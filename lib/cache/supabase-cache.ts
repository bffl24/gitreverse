import type { CachedPrompt, LibraryQuery, PromptCache } from "@/lib/cache/types";

export class SupabaseCache implements PromptCache {
  constructor(
    private readonly url: string,
    private readonly key: string,
  ) {}

  private endpoint(path: string, params?: URLSearchParams) {
    const query = params?.toString();
    return `${this.url.replace(/\/$/, "")}/rest/v1/${path}${query ? `?${query}` : ""}`;
  }

  private headers(prefer?: string) {
    return {
      apikey: this.key,
      Authorization: `Bearer ${this.key}`,
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
    };
  }

  async get(owner: string, repo: string, promptVersion: string, focusFingerprint?: string) {
    const params = new URLSearchParams({
      owner: `eq.${owner.toLowerCase()}`,
      repo: `eq.${repo.toLowerCase()}`,
      prompt_version: `eq.${promptVersion}`,
      select: "*",
      limit: "1",
    });
    params.set("focus_fingerprint", focusFingerprint ? `eq.${focusFingerprint}` : "is.null");

    const response = await fetch(this.endpoint("prompts", params), { headers: this.headers(), cache: "no-store" });
    if (!response.ok) return null;
    const rows = (await response.json()) as SupabasePromptRow[];
    return rows[0] ? fromRow(rows[0]) : null;
  }

  async set(entry: CachedPrompt) {
    const body = {
      owner: entry.owner.toLowerCase(),
      repo: entry.repo.toLowerCase(),
      prompt: entry.prompt,
      provider: entry.provider,
      prompt_version: entry.promptVersion,
      focus_fingerprint: entry.focusFingerprint ?? null,
      context: entry.context ?? null,
      created_at: entry.createdAt,
    };

    await fetch(this.endpoint("prompts"), {
      method: "POST",
      headers: this.headers("resolution=merge-duplicates"),
      body: JSON.stringify(body),
    });
  }

  async list(query: LibraryQuery) {
    const params = new URLSearchParams({
      select: "*",
      limit: String(query.limit ?? 24),
      offset: String(query.offset ?? 0),
    });

    if (query.search) {
      params.set("or", `(owner.ilike.*${query.search}*,repo.ilike.*${query.search}*,prompt.ilike.*${query.search}*)`);
    }

    const sort = query.sort ?? "newest";
    params.set("order", sort === "oldest" ? "created_at.asc" : sort === "trending" ? "views.desc" : "created_at.desc");

    const response = await fetch(this.endpoint("prompts", params), { headers: this.headers(), cache: "no-store" });
    if (!response.ok) return [];
    const rows = (await response.json()) as SupabasePromptRow[];
    return rows.map(fromRow);
  }

  async incrementViews(owner: string, repo: string) {
    await fetch(this.endpoint("views"), {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify({ owner: owner.toLowerCase(), repo: repo.toLowerCase() }),
    });
  }
}

type SupabasePromptRow = {
  owner: string;
  repo: string;
  prompt: string;
  provider: string;
  prompt_version: string;
  focus_fingerprint?: string | null;
  context?: CachedPrompt["context"];
  created_at: string;
  views?: number;
};

function fromRow(row: SupabasePromptRow): CachedPrompt {
  return {
    owner: row.owner,
    repo: row.repo,
    prompt: row.prompt,
    provider: row.provider,
    promptVersion: row.prompt_version,
    focusFingerprint: row.focus_fingerprint ?? undefined,
    context: row.context,
    createdAt: row.created_at,
    views: row.views ?? 0,
  };
}

