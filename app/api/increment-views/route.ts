import { createHash } from "node:crypto";
import { getCache } from "@/lib/cache";
import { env } from "@/lib/env";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { owner?: string; repo?: string };
    if (!body.owner || !body.repo) return Response.json({ ok: true });

    const salt = env("VIEWS_IP_SALT");
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const ipHash = salt && ip ? createHash("sha256").update(`${salt}:${ip}`).digest("hex") : undefined;

    await getCache().incrementViews(body.owner, body.repo, ipHash);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: true });
  }
}

