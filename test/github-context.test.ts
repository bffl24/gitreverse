import { afterEach, describe, expect, it, vi } from "vitest";
import { buildGitHubContext } from "@/lib/github/context-builder";

describe("buildGitHubContext", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses default_branch and retries main/master fallback for README and tree", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url === "https://api.github.com/repos/acme/tool") {
        return jsonResponse({
          name: "tool",
          owner: { login: "acme" },
          stargazers_count: 10,
          language: "TypeScript",
          description: "Useful tool",
          topics: ["devtools"],
          default_branch: "develop",
        });
      }

      if (url === "https://raw.githubusercontent.com/acme/tool/develop/README.md") {
        return new Response("missing", { status: 404 });
      }

      if (url === "https://raw.githubusercontent.com/acme/tool/main/README.md") {
        return new Response("README");
      }

      if (url === "https://api.github.com/repos/acme/tool/git/trees/develop") {
        return new Response("missing", { status: 404 });
      }

      if (url === "https://api.github.com/repos/acme/tool/git/trees/main") {
        return jsonResponse({
          tree: [
            { path: "app", type: "dir" },
            { path: "app/page.tsx", type: "file" },
            { path: "package.json", type: "file" },
          ],
        });
      }

      return new Response("unexpected", { status: 500 });
    });

    vi.stubGlobal("fetch", fetchMock);

    const context = await buildGitHubContext({ owner: "acme", repo: "tool" });

    expect(context.defaultBranch).toBe("develop");
    expect(context.readme).toBe("README");
    expect(context.tree).toEqual([
      { path: "app", type: "dir" },
      { path: "package.json", type: "file" },
    ]);
  });

  it("allows missing README", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url === "https://api.github.com/repos/acme/empty") {
          return jsonResponse({
            name: "empty",
            owner: { login: "acme" },
            stargazers_count: 0,
            language: null,
            description: null,
            topics: [],
            default_branch: "main",
          });
        }

        if (url.includes("raw.githubusercontent.com")) return new Response("missing", { status: 404 });
        if (url.includes("/git/trees/")) return jsonResponse({ tree: [] });
        return new Response("unexpected", { status: 500 });
      }),
    );

    const context = await buildGitHubContext({ owner: "acme", repo: "empty" });
    expect(context.readme).toBe("");
  });
});

function jsonResponse(body: unknown) {
  return Response.json(body);
}

