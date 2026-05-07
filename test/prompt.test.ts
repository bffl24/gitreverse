import { describe, expect, it } from "vitest";
import { focusFingerprint } from "@/lib/custom/fingerprint";
import { PROMPT_VERSION } from "@/lib/prompt";

describe("prompt foundation", () => {
  it("has explicit prompt versioning", () => {
    expect(PROMPT_VERSION).toMatch(/^gitreverse-prompt-v\d+$/);
  });

  it("fingerprints custom focus with md5", () => {
    expect(focusFingerprint("build the dashboard")).toHaveLength(32);
    expect(focusFingerprint(" build the dashboard ")).toBe(focusFingerprint("build the dashboard"));
  });
});

