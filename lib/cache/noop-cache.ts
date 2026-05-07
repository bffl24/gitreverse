import type { CachedPrompt, PromptCache } from "@/lib/cache/types";

export class NoopCache implements PromptCache {
  async get(): Promise<CachedPrompt | null> {
    return null;
  }

  async set(): Promise<void> {}

  async list(): Promise<CachedPrompt[]> {
    return [];
  }

  async incrementViews(): Promise<void> {}
}
