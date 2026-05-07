import { errorResponse } from "@/lib/errors";
import { runCustomReverse } from "@/lib/custom/proxy";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { repoUrl?: string; focus?: string };
    const result = await runCustomReverse(body.repoUrl ?? "", body.focus ?? "");
    return Response.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}

