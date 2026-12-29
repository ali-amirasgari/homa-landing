// server/modules/auth/auth.validation.ts
import { z } from "zod";
import { newPassword } from "./password";

export const loginInput = z.object({
  username: z.string("نام کاربری را وارد کنید.").trim().toLowerCase().min(1, "نام کاربری را وارد کنید.").max(60),
  password: z.string("رمز را وارد کنید.").min(1, "رمز را وارد کنید.").max(128),
});
export const changePasswordInput = z.object({
  currentPassword: z.string("رمز فعلی را وارد کنید.").min(1, "رمز فعلی را وارد کنید.").max(128),
  newPassword,
});
