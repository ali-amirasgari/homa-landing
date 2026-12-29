// server/http/error-response.ts
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError, TooManyRequestsError, type FieldErrors } from "../shared/errors";
import { logger } from "../shared/logger";

const reply = (status: number, message: string, fields: FieldErrors = {}, headers?: HeadersInit): NextResponse => NextResponse.json({ message, fields }, { status, headers });

/** Expected failures carry their own message. Anything else is logged and stays private. */
export function toErrorResponse(error: unknown, request: Request): NextResponse {
  if (error instanceof AppError) {
    return reply(error.status, error.message, error.fields, error instanceof TooManyRequestsError ? { "Retry-After": String(error.retryAfterSeconds) } : undefined);
  }
  if (error instanceof ZodError) {
    const fields: FieldErrors = {};
    for (const issue of error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
    return reply(422, fields.form ?? "چند بخش نیاز به اصلاح دارد.", fields);
  }
  logger.error("request failed", error, { method: request.method, path: new URL(request.url).pathname });
  return reply(500, "مشکلی پیش آمد. چند دقیقه‌ی دیگر دوباره تلاش کنید.");
}
