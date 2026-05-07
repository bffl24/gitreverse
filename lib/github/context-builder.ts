import { AppError, ERROR_CODES } from "@/lib/errors";
import { env } from "@/lib/env";
import type { RepoSlug } from "@/lib/repo-input";

export type GitHubTreeItem = {
  path: string;
  type: "file" | "dir" | "symlink" | "submodule";
};

export type GitHubContext = RepoSlug & {
  stars: number;
  language: string | null;
  description: string | null;
  topics: string[];
  defaultBranch: string;
  readme: string;
  tree: GitHubTreeItem[];
};

type RepoApiResponse = {
  name: string;
  owner: { login: string };
  stargazers_count: number;
  language: string | null;
  description: string | null;
  topics?: string[];
  default_branch: string;
};

type TreeApiResponse = {
  tree?: Array<{ path: string; type: GitHubTreeItem["type"] }>;
};

const README_LIMIT = 8000;

function githubHeaders() {
  const token = env("GITHUB_TOKEN");
  return {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function githubJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: githubHeaders(), cache: "no-store" });

  if (response.status === 404) {
    throw new AppError(ERROR_CODES.GITHUB_REPO_NOT_FOUND, "That public GitHub repository was not found.", 404);
  }

  if (response.status === 403 || response.status === 429) {
    throw new AppError(ERROR_CODES.GITHUB_RATE_LIMITED, "GitHub rate limited this request. Add GITHUB_TOKEN or try again later.", 429);
  }

  if (!response.ok) {
    throw new AppError(ERROR_CODES.GITHUB_FETCH_FAILED, "GitHub could not return repository context.", 502);
  }

  return (await response.json()) as T;
}

async function fetchReadme(owner: string, repo: string, branches: string[]) {
  for (const branch of branches) {
    const response = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${branch}/README.md`, {
      cache: "no-store",
    });

    if (response.ok) {
      return (await response.text()).slice(0, README_LIMIT);
    }
  }

  return "";
}

async function fetchTree(owner: string, repo: string, branches: string[]) {
  for (const branch of branches) {
    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}`, {
      headers: githubHeaders(),
      cache: "no-store",
    });

    if (response.ok) {
      const data = (await response.json()) as TreeApiResponse;
      return (data.tree ?? [])
        .filter((item) => item.path && !item.path.includes("/"))
        .map((item) => ({ path: item.path, type: item.type }));
    }
  }

  return [];
}

function branchCandidates(defaultBranch: string) {
  return Array.from(new Set([defaultBranch, "main", "master"].filter(Boolean)));
}

export async function buildGitHubContext(slug: RepoSlug): Promise<GitHubContext> {
  const repo = await githubJson<RepoApiResponse>(`https://api.github.com/repos/${slug.owner}/${slug.repo}`);
  const branches = branchCandidates(repo.default_branch);

  const [readme, tree] = await Promise.all([
    fetchReadme(repo.owner.login, repo.name, branches),
    fetchTree(repo.owner.login, repo.name, branches),
  ]);

  return {
    owner: repo.owner.login,
    repo: repo.name,
    stars: repo.stargazers_count,
    language: repo.language,
    description: repo.description,
    topics: repo.topics ?? [],
    defaultBranch: repo.default_branch,
    readme,
    tree,
  };
}

