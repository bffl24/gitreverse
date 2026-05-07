import { getCache } from "@/lib/cache";
import { buildGitHubContext } from "@/lib/github/context-builder";
import { getLlmProvider, type LlmProviderName } from "@/lib/llm";
import { buildPromptInstruction, PROMPT_VERSION } from "@/lib/prompt";
import { parseRepoInput, repoKey } from "@/lib/repo-input";

export type QuickReverseInput = {
  repoUrl: string;
  provider?: LlmProviderName;
  model?: string;
  apiKey?: string;
};

export type QuickReverseResult = {
  owner: string;
  repo: string;
  prompt: string;
  provider: string;
  model: string;
  cached: boolean;
};

const inFlight = new Map<string, Promise<QuickReverseResult>>();

export async function generateQuickReverse(input: QuickReverseInput): Promise<QuickReverseResult> {
  const slug = parseRepoInput(input.repoUrl);
  const key = `${repoKey(slug)}:${input.provider ?? "auto"}:${input.model ?? "default"}:${input.apiKey ? "byok" : "server"}:${PROMPT_VERSION}`;

  const existing = inFlight.get(key);
  if (existing) return existing;

  const promise = generate(slug, input).finally(() => {
    inFlight.delete(key);
  });

  inFlight.set(key, promise);
  return promise;
}

async function generate(
  slug: ReturnType<typeof parseRepoInput>,
  options: Pick<QuickReverseInput, "provider" | "model" | "apiKey">,
): Promise<QuickReverseResult> {
  const cache = getCache();
  const shouldUseServerCache = !options.apiKey;
  const cached = shouldUseServerCache ? await cache.get(slug.owner, slug.repo, PROMPT_VERSION) : null;
  if (cached) {
    return {
      owner: cached.owner,
      repo: cached.repo,
      prompt: cached.prompt,
      provider: cached.provider,
      model: cached.provider,
      cached: true,
    };
  }

  const context = await buildGitHubContext(slug);
  const provider = getLlmProvider(options.provider, {
    apiKey: options.apiKey,
    model: options.model,
  });
  const prompt = await provider.generate(buildPromptInstruction(context));

  if (shouldUseServerCache) {
    await cache.set({
      owner: context.owner,
      repo: context.repo,
      prompt,
      provider: provider.name,
      promptVersion: PROMPT_VERSION,
      context,
      createdAt: new Date().toISOString(),
    });
  }

  return {
    owner: context.owner,
    repo: context.repo,
    prompt,
    provider: provider.name,
    model: provider.model,
    cached: false,
  };
}
