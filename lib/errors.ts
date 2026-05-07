export const ERROR_CODES = {
  INVALID_REPO_INPUT: "INVALID_REPO_INPUT",
  GITHUB_REPO_NOT_FOUND: "GITHUB_REPO_NOT_FOUND",
  GITHUB_RATE_LIMITED: "GITHUB_RATE_LIMITED",
  GITHUB_FETCH_FAILED: "GITHUB_FETCH_FAILED",
  LLM_PROVIDER_MISSING: "LLM_PROVIDER_MISSING",
  LLM_PROVIDER_FAILED: "LLM_PROVIDER_FAILED",
  CUSTOM_SERVICE_UNAVAILABLE: "CUSTOM_SERVICE_UNAVAILABLE",
  CUSTOM_SERVICE_TIMEOUT: "CUSTOM_SERVICE_TIMEOUT",
  BAD_REQUEST: "BAD_REQUEST",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly status = 500,
  ) {
    super(message);
  }
}

export function errorResponse(error: unknown) {
  if (error instanceof AppError) {
    return Response.json({ error: { code: error.code, message: error.message } }, { status: error.status });
  }

  return Response.json(
    {
      error: {
        code: ERROR_CODES.INTERNAL_ERROR,
        message: "Something went wrong while processing the repository.",
      },
    },
    { status: 500 },
  );
}

