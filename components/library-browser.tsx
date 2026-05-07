"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/button";
import { CardFrame } from "@/components/card-frame";
import type { CachedPrompt } from "@/lib/cache/types";

const PAGE_SIZE = 24;

export function LibraryBrowser() {
  const [items, setItems] = useState<CachedPrompt[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState<"newest" | "trending" | "oldest">("newest");
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(id);
  }, [search]);

  useEffect(() => {
    setOffset(0);
  }, [debouncedSearch, sort]);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = new URLSearchParams({
      search: debouncedSearch,
      sort,
      limit: String(PAGE_SIZE),
      offset: String(offset),
    });

    fetch(`/api/library?${params}`)
      .then((response) => response.json())
      .then((data: { items?: CachedPrompt[] }) => {
        if (!active) return;
        setItems((current) => (offset === 0 ? data.items ?? [] : [...current, ...(data.items ?? [])]));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, offset, sort]);

  const canLoadMore = useMemo(() => items.length >= PAGE_SIZE && items.length % PAGE_SIZE === 0, [items.length]);

  return (
    <section className="grid gap-6">
      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search library"
          className="border-[3px] border-zinc-900 bg-[#fff4da] px-4 py-3 font-mono outline-none"
        />
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value as typeof sort)}
          className="border-[3px] border-zinc-900 bg-[#fff4da] px-4 py-3 font-mono font-black"
        >
          <option value="newest">Newest</option>
          <option value="trending">Trending</option>
          <option value="oldest">Oldest</option>
        </select>
      </div>

      {items.length === 0 && !loading ? (
        <CardFrame>
          <div className="p-6">
            <h2 className="text-2xl font-black">No saved prompts yet.</h2>
            <p className="mt-2 font-semibold">Library stays empty when Supabase is not configured.</p>
          </div>
        </CardFrame>
      ) : (
        <div className="grid gap-5 md:grid-cols-3">
          {items.map((item) => (
            <CardFrame key={`${item.owner}/${item.repo}/${item.createdAt}`}>
              <Link href={`/${item.owner}/${item.repo}`} className="block p-5">
                <div className="font-mono text-sm font-black text-[#d31611]">
                  {item.owner}/{item.repo}
                </div>
                <p className="mt-3 line-clamp-5 text-sm font-semibold leading-6">{item.prompt}</p>
              </Link>
            </CardFrame>
          ))}
        </div>
      )}

      {canLoadMore ? (
        <div>
          <Button type="button" tone="plain" onClick={() => setOffset((current) => current + PAGE_SIZE)} disabled={loading}>
            Load more
          </Button>
        </div>
      ) : null}
    </section>
  );
}

