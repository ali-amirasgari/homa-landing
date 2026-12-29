// api/src/middleware/rate-limit.ts
import type { Request, RequestHandler } from "express";
import { ipKeyGenerator, rateLimit, type Options } from "express-rate-limit";

const limiter = (limit: number, minutes: number, message: string, options: Partial<Options> = {}): RequestHandler =>
  rateLimit({ windowMs: minutes * 60_000, limit, standardHeaders: "draft-8", legacyHeaders: false, message: { message, fields: {} }, ...options });

const LOGIN_MESSAGE = "تلاش‌ها زیاد شد. ۱۵ دقیقه‌ی دیگر دوباره وارد شوید.";
const usernameOf = (req: Request): string => {
  const body: unknown = req.body;
  const name: unknown = typeof body === "object" && body !== null ? Reflect.get(body, "username") : "";
  return typeof name === "string" ? name.trim().toLowerCase().slice(0, 60) : "";
};

/** A campus or dormitory can share one address, so the public forms are not limited too tightly. */
export const submissionLimiter = (): RequestHandler => limiter(20, 60, "تعداد درخواست‌ها زیاد شد. یک ساعت دیگر دوباره بفرستید.");

/** One limit for each address, and one for each address and username together. Counting by username alone would let anyone lock a user out. */
export const loginLimiters = (): RequestHandler[] => [
  limiter(20, 15, LOGIN_MESSAGE, { skipSuccessfulRequests: true }),
  limiter(6, 15, LOGIN_MESSAGE, { skipSuccessfulRequests: true, keyGenerator: (req) => `${ipKeyGenerator(req.ip ?? "")}|${usernameOf(req)}` }),
];

export const passwordLimiter = (): RequestHandler =>
  limiter(8, 15, LOGIN_MESSAGE, { skipSuccessfulRequests: true, keyGenerator: (req) => req.user?.id ?? ipKeyGenerator(req.ip ?? "") });
