import { createHash } from "node:crypto";

export function focusFingerprint(focus: string) {
  return createHash("md5").update(focus.trim()).digest("hex");
}

