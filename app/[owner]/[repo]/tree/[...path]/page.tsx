import { redirect } from "next/navigation";

type TreeRedirectProps = {
  params: Promise<{
    owner: string;
    repo: string;
    path: string[];
  }>;
};

export default async function TreeRedirect({ params }: TreeRedirectProps) {
  const { owner, repo } = await params;
  redirect(`/${owner}/${repo}`);
}

