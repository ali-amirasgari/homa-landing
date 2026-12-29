// server/shared/rate-limiter.ts
import { createHash } from "node:crypto";
import { eq, lt, sql } from "drizzle-orm";
import type { Database } from "../db/client";
import { rateLimits } from "../db/schema";
import { TooManyRequestsError } from "./errors";

export interface RateLimitRule {
  name: string;
  limit: number;
  minutes: number;
  message: string;
}

const WAIT = "تلاش‌ها زیاد شد. ۱۵ دقیقه‌ی دیگر دوباره تلاش کنید.";
export const RATE_LIMITS = {
  // a campus or dormitory can share one address, so the public forms are not limited too tightly
  submission: { name: "submission", limit: 20, minutes: 60, message: "تعداد درخواست‌ها زیاد شد. یک ساعت دیگر دوباره بفرستید." },
  loginByAddress: { name: "login-address", limit: 20, minutes: 15, message: WAIT },
  // address and username together: counting by username alone would let anyone lock a user out
  loginByAccount: { name: "login-account", limit: 6, minutes: 15, message: WAIT },
  passwordChange: { name: "password", limit: 8, minutes: 15, message: WAIT },
} as const satisfies Record<string, RateLimitRule>;

/** Fixed windows, counted in PostgreSQL in one atomic statement. */
export class RateLimiter {
  constructor(private readonly db: Database) {}

  async hit(rule: RateLimitRule, subject: string): Promise<void> {
    if (Math.random() < 0.02) await this.db.delete(rateLimits).where(lt(rateLimits.resetsAt, sql`now()`));
    const resetsAt = sql`now() + make_interval(mins => ${rule.minutes})`;
    const [row] = await this.db
      .insert(rateLimits)
      .values({ key: this.keyOf(rule, subject), hits: 1, resetsAt })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: {
          hits: sql`case when ${rateLimits.resetsAt} < now() then 1 else ${rateLimits.hits} + 1 end`,
          resetsAt: sql`case when ${rateLimits.resetsAt} < now() then ${resetsAt} else ${rateLimits.resetsAt} end`,
        },
      })
      .returning({ hits: rateLimits.hits, resetsAt: rateLimits.resetsAt });
    if (row && row.hits > rule.limit) throw new TooManyRequestsError(rule.message, Math.max(1, Math.ceil((row.resetsAt.getTime() - Date.now()) / 1000)));
  }

  /** Takes a hit back, so that only failed attempts count. Counting first keeps parallel guesses from slipping through. */
  async forgive(rule: RateLimitRule, subject: string): Promise<void> {
    await this.db.update(rateLimits).set({ hits: sql`greatest(${rateLimits.hits} - 1, 0)` }).where(eq(rateLimits.key, this.keyOf(rule, subject)));
  }

  /** Hashed, so the table does not turn into a list of visitors. */
  private keyOf(rule: RateLimitRule, subject: string): string {
    return `${rule.name}:${createHash("sha256").update(subject).digest("base64url")}`;
  }
}
