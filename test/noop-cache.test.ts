import { describe, expect, it } from "vitest";
import { NoopCache } from "@/lib/cache/noop-cache";

describe("NoopCache", () => {
  it("returns no cached prompt and empty library", async () => {
    const cache = new NoopCache();
    await expect(cache.get("owner", "repo", "v1")).resolves.toBeNull();
    await expect(cache.list({ search: "anything" })).resolves.toEqual([]);
    await expect(cache.incrementViews("owner", "repo")).resolves.toBeUndefined();
  });
});

