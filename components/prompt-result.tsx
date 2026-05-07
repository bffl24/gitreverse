"use client";

import { useEffect, useRef } from "react";
import { CardFrame } from "@/components/card-frame";

export function PromptResult({ prompt }: { prompt: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [prompt]);

  return (
    <div ref={ref}>
      <CardFrame>
        <div className="border-b-[3px] border-zinc-900 px-5 py-3 font-mono text-sm font-black">Generated Prompt</div>
        <pre className="max-h-[70vh] overflow-auto whitespace-pre-wrap p-5 font-mono text-sm leading-6">{prompt}</pre>
      </CardFrame>
    </div>
  );
}
