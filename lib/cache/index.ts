import { env, hasSupabaseEnv } from "@/lib/env";
import { NoopCache } from "@/lib/cache/noop-cache";
import { SupabaseCache } from "@/lib/cache/supabase-cache";
import type { PromptCache } from "@/lib/cache/types";

let cache: PromptCache | undefined;

export function getCache(): PromptCache {
  if (cache) return cache;

  if (!hasSupabaseEnv()) {
    cache = new NoopCache();
    return cache;
  }

  cache = new SupabaseCache(env("SUPABASE_URL")!, env("SUPABASE_PUBLISHABLE_KEY")!);
  return cache;
}

