import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "plain";
};

export function Button({ className = "", tone = "primary", ...props }: ButtonProps) {
  const toneClass = tone === "primary" ? "bg-[#d31611] text-white" : "bg-[#FFFDF8] text-zinc-900";

  return (
    <button
      className={`border-[3px] border-zinc-900 px-5 py-3 font-mono text-sm font-black transition hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-[#ffc480] hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-60 ${toneClass} ${className}`}
      {...props}
    />
  );
}
