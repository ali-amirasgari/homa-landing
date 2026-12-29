// api/src/middleware/error-handler.ts
import type { ErrorRequestHandler } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { AppError, type FieldErrors } from "../shared/errors.js";
import { logger } from "../shared/logger.js";

const statusOf = (error: unknown): number => {
  const status = typeof error === "object" && error !== null && "status" in error ? Number(error.status) : 500;
  return Number.isInteger(status) ? status : 500;
};

export const errorHandler: ErrorRequestHandler = (error: unknown, req, res, next) => {
  if (res.headersSent) return next(error);
  const reply = (status: number, message: string, fields: FieldErrors = {}): void => void res.status(status).json({ message, fields });

  if (error instanceof AppError) return reply(error.status, error.message, error.fields);
  if (error instanceof ZodError) {
    const fields: FieldErrors = {};
    for (const issue of error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
    return reply(422, fields.form ?? "چند بخش نیاز به اصلاح دارد.", fields);
  }
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE" ? "حجم رزومه باید کمتر از ۵ مگابایت باشد." : "فایل فرستاده‌شده پذیرفته نیست.";
    return reply(422, message, { resume: message });
  }
  const status = statusOf(error); // body-parser marks malformed requests with a 4xx status
  if (status >= 400 && status < 500) return reply(status, "درخواست نامعتبر است.");

  logger.error("request failed", error, { method: req.method, path: req.path });
  reply(500, "مشکلی پیش آمد. چند دقیقه‌ی دیگر دوباره تلاش کنید.");
};
