// api/src/modules/auth/password.ts
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { z } from "zod";

const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 2 ** 26 } as const; // an OWASP-recommended scrypt setting, 32 MB a hash
const derive = (password: string, salt: Buffer): Promise<Buffer> =>
  new Promise((resolve, reject) => scrypt(password.normalize("NFKC"), salt, 64, COST, (error, key) => (error ? reject(error) : resolve(key))));

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt = "", hash = ""] = stored.split(":");
  const expected = Buffer.from(hash, "hex");
  const actual = await derive(password, Buffer.from(salt, "hex"));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/** Length matters more than symbols, so there is no "one uppercase letter" rule. */
export const newPassword = z
  .string("رمز را وارد کنید.")
  .min(12, "رمز باید دست‌کم ۱۲ نویسه باشد.")
  .max(128, "رمز بیش از حد طولانی است.")
  .refine((v) => new Set(v).size >= 5, "رمز خیلی ساده است. از نویسه‌های متنوع‌تری استفاده کنید.");
