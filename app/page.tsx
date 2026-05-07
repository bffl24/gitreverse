import { ReverseForm } from "@/components/reverse-form";

export default function Home() {
  return (
    <div className="mx-auto grid max-w-6xl gap-7 px-4 py-8">
      <section className="grid gap-3">
        <h1 className="max-w-5xl text-[clamp(48px,7vw,96px)] font-black leading-[0.95] tracking-normal">
          Turn a GitHub repo into an AI coding prompt.
        </h1>
        <p className="max-w-2xl text-lg font-semibold">
          Paste a public repository and get one concise prompt for Codex, Cursor, Claude Code, or ChatGPT code mode.
        </p>
      </section>
      <ReverseForm />
    </div>
  );
}
