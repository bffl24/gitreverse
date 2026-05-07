import type { GitHubContext } from "@/lib/github/context-builder";

export const PROMPT_VERSION = "gitreverse-prompt-v1";

export function buildPromptInstruction(context: GitHubContext, focus?: string) {
  const topics = context.topics.length ? context.topics.join(", ") : "none";
  const files = context.tree.map((item) => `${item.type}: ${item.path}`).join("\n") || "No depth-1 files found.";

  return `You are GitReverse. Write exactly one 120-200 word natural-language prompt that a developer can paste into an AI coding assistant to recreate this public GitHub project from scratch.

Focus on product intent, user-facing behavior, important constraints, and the shape of the app. Avoid implementation minutiae, dependency dumps, and file-by-file instructions.

Repository: ${context.owner}/${context.repo}
Description: ${context.description || "No description"}
Primary language: ${context.language || "Unknown"}
Stars: ${context.stars}
Topics: ${topics}
Default branch: ${context.defaultBranch}
Custom focus: ${focus?.trim() || "none"}

Depth-1 file tree:
${files}

README excerpt:
${context.readme || "No README available."}`;
}

