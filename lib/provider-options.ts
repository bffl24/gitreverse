export type ClientProvider = "openrouter" | "google-ai-studio";

export type ModelOption = {
  label: string;
  value: string;
  note: string;
};

export type ProviderOption = {
  label: string;
  value: ClientProvider;
  keyUrl: string;
  keyPrefix: string;
  models: ModelOption[];
};

export const PROVIDER_OPTIONS: ProviderOption[] = [
  {
    label: "OpenRouter",
    value: "openrouter",
    keyUrl: "https://openrouter.ai/keys",
    keyPrefix: "sk-or-",
    models: [
      {
        label: "Gemini 2.5 Pro",
        value: "google/gemini-2.5-pro",
        note: "Default",
      },
      {
        label: "Qwen3 Coder free",
        value: "qwen/qwen3-coder:free",
        note: "Free OpenRouter model",
      },
      {
        label: "OpenRouter free router",
        value: "openrouter/free",
        note: "Routes to an available free model",
      },
    ],
  },
  {
    label: "Google AI Studio",
    value: "google-ai-studio",
    keyUrl: "https://aistudio.google.com/apikey",
    keyPrefix: "AIza",
    models: [
      {
        label: "Gemini 2.5 Pro",
        value: "gemini-2.5-pro",
        note: "Default",
      },
    ],
  },
];

export function getProviderOption(provider: ClientProvider) {
  return PROVIDER_OPTIONS.find((option) => option.value === provider) ?? PROVIDER_OPTIONS[0];
}

