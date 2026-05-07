import { describe, expect, it } from "vitest";
import { parseRepoInput } from "@/lib/repo-input";
import { AppError, ERROR_CODES } from "@/lib/errors";

describe("parseRepoInput", () => {
  it("parses owner/repo", () => {
    expect(parseRepoInput("openai/codex")).toEqual({ owner: "openai", repo: "codex" });
  });

  it("parses github.com shorthand", () => {
    expect(parseRepoInput("github.com/vercel/next.js")).toEqual({ owner: "vercel", repo: "next.js" });
  });

  it("parses full GitHub URLs", () => {
    expect(parseRepoInput("https://github.com/facebook/react")).toEqual({ owner: "facebook", repo: "react" });
  });

  it("rejects non-GitHub URLs", () => {
    expect(() => parseRepoInput("https://example.com/a/b")).toThrow(AppError);
    try {
      parseRepoInput("https://example.com/a/b");
    } catch (error) {
      expect(error).toMatchObject({ code: ERROR_CODES.INVALID_REPO_INPUT, status: 400 });
    }
  });
});

