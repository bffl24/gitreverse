import type { ReactNode } from "react";

type CardFrameProps = {
  children: ReactNode;
  className?: string;
};

export function CardFrame({ children, className = "" }: CardFrameProps) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-0 translate-x-2 translate-y-2 border-[3px] border-zinc-900 bg-[#ffc480]" />
      <div className="relative border-[3px] border-zinc-900 bg-[#FFFDF8]">{children}</div>
    </div>
  );
}

