import { getCache } from "@/lib/cache";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sort = url.searchParams.get("sort");

  const items = await getCache().list({
    search: url.searchParams.get("search") ?? undefined,
    sort: sort === "trending" || sort === "oldest" ? sort : "newest",
    limit: Number(url.searchParams.get("limit") ?? 24),
    offset: Number(url.searchParams.get("offset") ?? 0),
  });

  return Response.json({ items });
}

