export type LlmProviderName = "openrouter" | "google-ai-studio";

export type LlmProvider = {
  name: LlmProviderName;
  model: string;
  generate(prompt: string): Promise<string>;
};

