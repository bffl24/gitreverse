"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CardFrame } from "@/components/card-frame";

type HistoryItem = {
  owner: string;
  repo: string;
  prompt: string;
  provider: string;
};

export function HistoryBrowser() {
  const [items, setItems] = useState<HistoryItem[]>([]);

  useEffect(() => {
    setItems(JSON.parse(window.localStorage.getItem("gitreverse-history") ?? "[]") as HistoryItem[]);
  }, []);

  if (items.length === 0) {
    return (
      <CardFrame>
        <div className="p-6">
          <h2 className="text-2xl font-black">No local history yet.</h2>
          <p className="mt-2 font-semibold">History is stored only in this browser and keeps the latest 20 prompts.</p>
        </div>
      </CardFrame>
    );
  }

  return (
    <div className="grid gap-5">
      {items.map((item) => (
        <CardFrame key={`${item.owner}/${item.repo}`}>
          <Link href={`/${item.owner}/${item.repo}`} className="block p-5">
            <div className="font-mono text-sm font-black text-[#d31611]">
              {item.owner}/{item.repo}
            </div>
            <p className="mt-3 whitespace-pre-wrap font-mono text-sm leading-6">{item.prompt}</p>
          </Link>
        </CardFrame>
      ))}
    </div>
  );
}

