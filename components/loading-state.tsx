"use client";

import { useEffect, useState } from "react";

const FLAVOR_TEXT = ["Gathering metadata...", "Reading README...", "Mapping files...", "Shaping prompt..."];

export function LoadingState() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % FLAVOR_TEXT.length);
    }, 450);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-3 font-mono text-sm font-bold">
      <span className="h-5 w-5 animate-spin rounded-full border-[3px] border-zinc-900 border-t-[#d31611]" />
      <span>{FLAVOR_TEXT[index]}</span>
    </div>
  );
}

