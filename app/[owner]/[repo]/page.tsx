import { notFound } from "next/navigation";
import { CardFrame } from "@/components/card-frame";
import { getCache } from "@/lib/cache";
import { PROMPT_VERSION } from "@/lib/prompt";

type DetailPageProps = {
  params: Promise<{
    owner: string;
    repo: string;
  }>;
};

export default async function DetailPage({ params }: DetailPageProps) {
  const { owner, repo } = await params;
  const item = await getCache().get(owner, repo, PROMPT_VERSION);

  if (!item) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <CardFrame>
          <div className="p-6">
            <h1 className="text-3xl font-black">
              {owner}/{repo}
            </h1>
            <p className="mt-3 font-semibold">No cached prompt is available. Generate it from the home page.</p>
          </div>
        </CardFrame>
      </div>
    );
  }

  if (!item.owner || !item.repo) notFound();

  return (
    <div className="mx-auto grid max-w-4xl gap-6 px-4 py-10">
      <div>
        <h1 className="text-4xl font-black">
          {item.owner}/{item.repo}
        </h1>
        <p className="mt-2 font-mono text-sm font-black text-[#d31611]">{item.provider}</p>
      </div>
      <CardFrame>
        <pre className="max-h-[70vh] overflow-auto whitespace-pre-wrap p-5 font-mono text-sm leading-6">{item.prompt}</pre>
      </CardFrame>
    </div>
  );
}

