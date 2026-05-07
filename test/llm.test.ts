import { afterEach, describe, expect, it } from "vitest";
import { AppError, ERROR_CODES } from "@/lib/errors";
import { getLlmProvider } from "@/lib/llm";

describe("getLlmProvider", () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = originalEnv;
  });

  it("returns a stable missing-provider error when no API keys exist", () => {
    process.env = { ...originalEnv, OPENROUTER_API_KEY: "", GOOGLE_GENERATIVE_AI_API_KEY: "" };

    expect(() => getLlmProvider()).toThrow(AppError);

    try {
      getLlmProvider();
    } catch (error) {
      expect(error).toMatchObject({ code: ERROR_CODES.LLM_PROVIDER_MISSING, status: 503 });
    }
  });

  it("allows an OpenRouter BYOK provider without server env keys", () => {
    process.env = { ...originalEnv, OPENROUTER_API_KEY: "", GOOGLE_GENERATIVE_AI_API_KEY: "" };

    const provider = getLlmProvider("openrouter", {
      apiKey: "sk-or-test",
      model: "qwen/qwen3-coder:free",
    });

    expect(provider.name).toBe("openrouter");
    expect(provider.model).toBe("qwen/qwen3-coder:free");
  });

  it("allows a Google AI Studio BYOK provider without server env keys", () => {
    process.env = { ...originalEnv, OPENROUTER_API_KEY: "", GOOGLE_GENERATIVE_AI_API_KEY: "" };

    const provider = getLlmProvider("google-ai-studio", {
      apiKey: "AIza-test",
      model: "gemini-2.5-pro",
    });

    expect(provider.name).toBe("google-ai-studio");
    expect(provider.model).toBe("gemini-2.5-pro");
  });
});
