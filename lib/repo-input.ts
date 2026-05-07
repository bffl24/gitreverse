import { AppError, ERROR_CODES } from "@/lib/errors";

export type RepoSlug = {
  owner: string;
  repo: string;
};

const OWNER_REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

export function parseRepoInput(input: string): RepoSlug {
  const trimmed = input.trim().replace(/\/+$/, "");
  if (!trimmed) {
    throw new AppError(ERROR_CODES.INVALID_REPO_INPUT, "Enter a GitHub repository URL or owner/repo slug.", 400);
  }

  let slug = trimmed;

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    const url = new URL(trimmed);
    if (url.hostname !== "github.com" && url.hostname !== "www.github.com") {
      throw new AppError(ERROR_CODES.INVALID_REPO_INPUT, "Only public GitHub repository URLs are supported.", 400);
    }
    const [owner, repo] = url.pathname.split("/").filter(Boolean);
    slug = `${owner ?? ""}/${repo ?? ""}`;
  } else if (trimmed.startsWith("github.com/")) {
    const [owner, repo] = trimmed.replace(/^github\.com\//, "").split("/");
    slug = `${owner ?? ""}/${repo ?? ""}`;
  }

  if (!OWNER_REPO.test(slug)) {
    throw new AppError(ERROR_CODES.INVALID_REPO_INPUT, "Use a repo like owner/repo or https://github.com/owner/repo.", 400);
  }

  const [owner, repo] = slug.split("/");
  return { owner, repo: repo.replace(/\.git$/, "") };
}

export function repoKey({ owner, repo }: RepoSlug) {
  return `${owner.toLowerCase()}/${repo.toLowerCase()}`;
}

