import Link from "next/link";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b-[3px] border-zinc-900 bg-[#FFFDF8]/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="font-mono text-2xl font-black tracking-normal">
          Git<span className="text-[#d31611]">Reverse</span>
        </Link>
        <div className="flex items-center gap-2 font-mono text-[15px] font-bold">
          <Link className="px-2.5 py-2 hover:text-[#d31611]" href="/library">
            Library
          </Link>
          <Link className="px-2.5 py-2 hover:text-[#d31611]" href="/history">
            History
          </Link>
          <a className="px-2.5 py-2 hover:text-[#d31611]" href="https://github.com" rel="noreferrer" target="_blank">
            GitHub
          </a>
        </div>
      </nav>
    </header>
  );
}
