import { AppError, ERROR_CODES } from "@/lib/errors";
import { createGoogleAiStudioProvider } from "@/lib/llm/google-ai-studio";
import { createOpenRouterProvider } from "@/lib/llm/openrouter";
import type { LlmProvider, LlmProviderName } from "@/lib/llm/types";

type LlmProviderOptions = {
  apiKey?: string;
  model?: string;
};

export function getLlmProvider(preferred?: LlmProviderName, options: LlmProviderOptions = {}): LlmProvider {
  if (preferred === "openrouter" && options.apiKey) {
    return createOpenRouterProvider(options)!;
  }

  if (preferred === "google-ai-studio" && options.apiKey) {
    return createGoogleAiStudioProvider(options)!;
  }

  const providers = [createOpenRouterProvider(), createGoogleAiStudioProvider()].filter(Boolean) as LlmProvider[];

  if (preferred) {
    const provider = providers.find((item) => item.name === preferred);
    if (provider) return provider;
  }

  const provider = providers[0];
  if (!provider) {
    throw new AppError(
      ERROR_CODES.LLM_PROVIDER_MISSING,
      "GitReverse is not configured for prompt generation yet. The server needs an OpenRouter or Google AI Studio key.",
      503,
    );
  }

  return provider;
}

export type { LlmProviderName };
