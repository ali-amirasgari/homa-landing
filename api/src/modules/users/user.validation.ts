// api/src/modules/users/user.validation.ts
import { z } from "zod";
import { ROLES } from "../../db/schema.js";
import { line } from "../../shared/validation.js";
import { newPassword } from "../auth/password.js";

export const username = z
  .string("نام کاربری را وارد کنید.")
  .trim()
  .toLowerCase()
  .regex(/^[a-z][a-z0-9._-]{2,31}$/, "نام کاربری ۳ تا ۳۲ نویسه‌ی لاتین است و با حرف شروع می‌شود.");

export const createUserInput = z
  .object({ username, displayName: line(60), role: z.enum(ROLES, "نقش را انتخاب کنید."), password: newPassword })
  .refine((v) => !v.password.toLowerCase().includes(v.username), { path: ["password"], error: "رمز نباید نام کاربری را در خود داشته باشد." });
export const updateUserInput = z
  .strictObject({ displayName: line(60), role: z.enum(ROLES), isActive: z.boolean() })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "تغییری فرستاده نشده است.");
export const resetPasswordInput = z.object({ password: newPassword });

export type CreateUserInput = z.infer<typeof createUserInput>;
export type UpdateUserInput = z.infer<typeof updateUserInput>;
