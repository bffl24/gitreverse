import { getCache } from "@/lib/cache";
import { AppError, ERROR_CODES } from "@/lib/errors";
import { env } from "@/lib/env";
import { buildGitHubContext } from "@/lib/github/context-builder";
import { buildPromptInstruction, PROMPT_VERSION } from "@/lib/prompt";
import { focusFingerprint } from "@/lib/custom/fingerprint";
import { parseRepoInput } from "@/lib/repo-input";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

export async function runCustomReverse(repoUrl: string, focus: string) {
  const slug = parseRepoInput(repoUrl);
  const fingerprint = focusFingerprint(focus);
  const cache = getCache();
  const cached = await cache.get(slug.owner, slug.repo, PROMPT_VERSION, fingerprint);
  if (cached) {
    return { owner: cached.owner, repo: cached.repo, prompt: cached.prompt, cached: true };
  }

  const context = await buildGitHubContext(slug);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FIFTEEN_MINUTES);

  try {
    const response = await fetch(env("CUSTOM_REVERSE_SERVICE_URL") ?? "http://localhost:3001", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        repoUrl,
        focus,
        context,
        instruction: buildPromptInstruction(context, focus),
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new AppError(ERROR_CODES.CUSTOM_SERVICE_UNAVAILABLE, customUnavailableMessage(), 503);
    }

    const data = (await response.json()) as { prompt?: string };
    const prompt = data.prompt?.trim();
    if (!prompt) throw new AppError(ERROR_CODES.CUSTOM_SERVICE_UNAVAILABLE, customUnavailableMessage(), 503);

    await cache.set({
      owner: context.owner,
      repo: context.repo,
      prompt,
      provider: "custom",
      promptVersion: PROMPT_VERSION,
      focusFingerprint: fingerprint,
      context,
      createdAt: new Date().toISOString(),
    });

    return { owner: context.owner, repo: context.repo, prompt, cached: false };
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new AppError(ERROR_CODES.CUSTOM_SERVICE_TIMEOUT, "Custom reverse timed out after 15 minutes.", 504);
    }
    throw new AppError(ERROR_CODES.CUSTOM_SERVICE_UNAVAILABLE, customUnavailableMessage(), 503);
  } finally {
    clearTimeout(timeout);
  }
}

export async function streamCustomReverse(repoUrl: string, focus: string) {
  parseRepoInput(repoUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FIFTEEN_MINUTES);

  try {
    const response = await fetch(`${env("CUSTOM_REVERSE_SERVICE_URL") ?? "http://localhost:3001"}/stream`, {
      method: "POST",
      headers: {
        Accept: "text/event-stream",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ repoUrl, focus }),
      signal: controller.signal,
    });

    if (!response.ok || !response.body) {
      throw new AppError(ERROR_CODES.CUSTOM_SERVICE_UNAVAILABLE, customUnavailableMessage(), 503);
    }

    return new Response(response.body, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new AppError(ERROR_CODES.CUSTOM_SERVICE_TIMEOUT, "Custom reverse stream timed out after 15 minutes.", 504);
    }
    throw new AppError(ERROR_CODES.CUSTOM_SERVICE_UNAVAILABLE, customUnavailableMessage(), 503);
  } finally {
    clearTimeout(timeout);
  }
}

function customUnavailableMessage() {
  return "Custom reverse service is unavailable. Start CUSTOM_REVERSE_SERVICE_URL or use quick reverse.";
}

