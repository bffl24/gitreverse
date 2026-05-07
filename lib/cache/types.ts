import type { GitHubContext } from "@/lib/github/context-builder";

export type CachedPrompt = {
  owner: string;
  repo: string;
  prompt: string;
  provider: string;
  promptVersion: string;
  focusFingerprint?: string;
  context?: GitHubContext;
  createdAt: string;
  views?: number;
};

export type LibraryQuery = {
  search?: string;
  sort?: "newest" | "trending" | "oldest";
  limit?: number;
  offset?: number;
};

export interface PromptCache {
  get(owner: string, repo: string, promptVersion: string, focusFingerprint?: string): Promise<CachedPrompt | null>;
  set(entry: CachedPrompt): Promise<void>;
  list(query: LibraryQuery): Promise<CachedPrompt[]>;
  incrementViews(owner: string, repo: string, ipHash?: string): Promise<void>;
}

