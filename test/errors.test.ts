import { describe, expect, it } from "vitest";
import { AppError, ERROR_CODES, errorResponse } from "@/lib/errors";

describe("errorResponse", () => {
  it("serializes AppError with stable code", async () => {
    const response = errorResponse(new AppError(ERROR_CODES.BAD_REQUEST, "Bad request", 400));
    await expect(response.json()).resolves.toEqual({
      error: {
        code: ERROR_CODES.BAD_REQUEST,
        message: "Bad request",
      },
    });
    expect(response.status).toBe(400);
  });
});

