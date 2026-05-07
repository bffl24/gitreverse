import { AppError, ERROR_CODES } from "@/lib/errors";
import { env } from "@/lib/env";
import type { LlmProvider } from "@/lib/llm/types";

type OpenRouterOptions = {
  apiKey?: string;
  model?: string;
};

export function createOpenRouterProvider(options: OpenRouterOptions = {}): LlmProvider | null {
  const apiKey = options.apiKey || env("OPENROUTER_API_KEY");
  if (!apiKey) return null;

  const model = options.model || env("OPENROUTER_MODEL") || "google/gemini-2.5-pro";

  return {
    name: "openrouter",
    model,
    async generate(prompt: string) {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://gitreverse.local",
          "X-Title": "GitReverse",
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
          temperature: 0.3,
        }),
      });

      if (!response.ok) {
        throw new AppError(ERROR_CODES.LLM_PROVIDER_FAILED, "OpenRouter could not generate the prompt.", 502);
      }

      const data = (await response.json()) as OpenRouterResponse;
      const content = data.choices?.[0]?.message?.content?.trim();
      if (!content) {
        throw new AppError(ERROR_CODES.LLM_PROVIDER_FAILED, "OpenRouter returned an empty prompt.", 502);
      }
      return content;
    },
  };
}

type OpenRouterResponse = {
  choices?: Array<{ message?: { content?: string } }>;
};
