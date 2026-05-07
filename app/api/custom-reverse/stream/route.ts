import { errorResponse } from "@/lib/errors";
import { streamCustomReverse } from "@/lib/custom/proxy";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { repoUrl?: string; focus?: string };
    return await streamCustomReverse(body.repoUrl ?? "", body.focus ?? "");
  } catch (error) {
    return errorResponse(error);
  }
}

