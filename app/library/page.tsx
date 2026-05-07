import { LibraryBrowser } from "@/components/library-browser";

export default function LibraryPage() {
  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10">
      <div>
        <h1 className="text-4xl font-black">Library</h1>
        <p className="mt-2 font-semibold">Browse cached GitReverse prompts when Supabase is configured.</p>
      </div>
      <LibraryBrowser />
    </div>
  );
}

