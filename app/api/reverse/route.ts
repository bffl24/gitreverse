import { errorResponse } from "@/lib/errors";
import { generateQuickReverse, type QuickReverseInput } from "@/lib/llm/generate-reverse";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as QuickReverseInput;
    const result = await generateQuickReverse(body);
    return Response.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}

