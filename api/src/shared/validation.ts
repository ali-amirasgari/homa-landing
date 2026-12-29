// api/src/shared/validation.ts
import { z } from "zod";
import { SUBMISSION_STATUSES } from "../db/schema.js";

const PERSIAN = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC = "٠١٢٣٤٥٦٧٨٩";

export const toLatinDigits = (value: string): string =>
  value.replace(/[۰-۹]/g, (d) => String(PERSIAN.indexOf(d))).replace(/[٠-٩]/g, (d) => String(ARABIC.indexOf(d)));

/** Any digits, separators dropped, +98 and 0098 turned into 0. */
export const normalizePhone = (value: string): string =>
  toLatinDigits(value).replace(/[^\d+]/g, "").replace(/^(\+98|0098)/, "0");

const TOO_LONG = "متن این بخش بیش از حد طولانی است.";
// eslint-disable-next-line no-control-regex
const clean = (value: string): string => value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim();

const REQUIRED = "این بخش را کامل کنید.";
export const line = (max: number) =>
  z.string(REQUIRED).transform((v) => clean(v).replace(/\s+/g, " ")).pipe(z.string().min(2, REQUIRED).max(max, TOO_LONG));
export const optionalText = (max: number) =>
  z.string().transform(clean).pipe(z.string().max(max, TOO_LONG)).optional().transform((v) => v || null);
export const email = z.string(REQUIRED).trim().toLowerCase().max(200, TOO_LONG).pipe(z.email("ایمیل را درست وارد کنید."));
export const mobile = z
  .string(REQUIRED)
  .transform(normalizePhone)
  .pipe(z.string().regex(/^09\d{9}$/, "شماره‌ی موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود."));
export const phone = z
  .string(REQUIRED)
  .transform(normalizePhone)
  .pipe(z.string().regex(/^0\d{10}$/, "شماره را ۱۱ رقمی و با کد شهر وارد کنید."));
export const optionalUrl = z
  .string()
  .trim()
  .max(300, TOO_LONG)
  .optional()
  .transform((v) => v || null)
  .pipe(z.url({ protocol: /^https?$/, error: "نشانی باید با https:// شروع شود." }).nullable());

export const idParams = z.object({ id: z.uuid() });
export const listQuery = z.object({
  q: z.string().trim().max(100).transform((v) => toLatinDigits(v)).optional(),
  status: z.enum(SUBMISSION_STATUSES).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
});
export type ListQuery = z.infer<typeof listQuery>;

export const reviewInput = z
  // a missing note means "leave it as it is", an empty one clears it
  .strictObject({ status: z.enum(SUBMISSION_STATUSES).optional(), note: z.string().transform((v) => clean(v) || null).pipe(z.string().max(2000, TOO_LONG).nullable()).optional() })
  .refine((v) => v.status !== undefined || v.note !== undefined, "تغییری فرستاده نشده است.");
export type ReviewInput = z.infer<typeof reviewInput>;

/** Hidden field that people never see and simple bots fill in. */
export const isBot = (body: unknown): boolean => typeof body === "object" && body !== null && Boolean(Reflect.get(body, "website"));
