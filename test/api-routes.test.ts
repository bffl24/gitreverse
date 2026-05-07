import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as customReversePost } from "@/app/api/custom-reverse/route";
import { POST as incrementViewsPost } from "@/app/api/increment-views/route";
import { POST as reversePost } from "@/app/api/reverse/route";
import { ERROR_CODES } from "@/lib/errors";

describe("api routes", () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = originalEnv;
    vi.unstubAllGlobals();
  });

  it("returns stable invalid repo errors", async () => {
    const response = await reversePost(jsonRequest({ repoUrl: "not a repo" }));
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: ERROR_CODES.INVALID_REPO_INPUT },
    });
  });

  it("increment views silently skips without Supabase", async () => {
    process.env = { ...originalEnv, SUPABASE_URL: "", SUPABASE_PUBLISHABLE_KEY: "" };
    const response = await incrementViewsPost(jsonRequest({ owner: "acme", repo: "tool" }));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it("manual reverse returns clean 503 when custom service is unavailable", async () => {
    process.env = { ...originalEnv, SUPABASE_URL: "", SUPABASE_PUBLISHABLE_KEY: "" };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url === "https://api.github.com/repos/acme/tool") {
          return Response.json({
            name: "tool",
            owner: { login: "acme" },
            stargazers_count: 0,
            language: "TypeScript",
            description: "Tool",
            topics: [],
            default_branch: "main",
          });
        }

        if (url.includes("raw.githubusercontent.com")) return new Response("README");
        if (url.includes("/git/trees/")) return Response.json({ tree: [] });
        return new Response("down", { status: 503 });
      }),
    );

    const response = await customReversePost(jsonRequest({ repoUrl: "acme/tool", focus: "docs" }));
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: ERROR_CODES.CUSTOM_SERVICE_UNAVAILABLE,
        message: expect.stringContaining("Custom reverse service is unavailable"),
      },
    });
  });
});

function jsonRequest(body: unknown) {
  return new Request("http://localhost/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

