import { AppError, ERROR_CODES } from "@/lib/errors";
import { env } from "@/lib/env";
import type { LlmProvider } from "@/lib/llm/types";

type GoogleAiStudioOptions = {
  apiKey?: string;
  model?: string;
};

export function createGoogleAiStudioProvider(options: GoogleAiStudioOptions = {}): LlmProvider | null {
  const apiKey = options.apiKey || env("GOOGLE_GENERATIVE_AI_API_KEY");
  if (!apiKey) return null;

  const model = options.model || env("GOOGLE_AI_STUDIO_MODEL") || "gemini-2.5-pro";

  return {
    name: "google-ai-studio",
    model,
    async generate(prompt: string) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: prompt }],
              },
            ],
            generationConfig: {
              temperature: 0.3,
            },
          }),
        },
      );

      if (!response.ok) {
        throw new AppError(ERROR_CODES.LLM_PROVIDER_FAILED, "Google AI Studio could not generate the prompt.", 502);
      }

      const data = (await response.json()) as GoogleResponse;
      const content = data.candidates?.[0]?.content?.parts?.map((part) => part.text).join("").trim();
      if (!content) {
        throw new AppError(ERROR_CODES.LLM_PROVIDER_FAILED, "Google AI Studio returned an empty prompt.", 502);
      }
      return content;
    },
  };
}

type GoogleResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
};
