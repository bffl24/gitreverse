import { HistoryBrowser } from "@/components/history-browser";

export default function HistoryPage() {
  return (
    <div className="mx-auto grid max-w-4xl gap-6 px-4 py-10">
      <div>
        <h1 className="text-4xl font-black">History</h1>
        <p className="mt-2 font-semibold">Local-only prompt history for this browser.</p>
      </div>
      <HistoryBrowser />
    </div>
  );
}

