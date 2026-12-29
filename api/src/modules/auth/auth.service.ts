// api/src/modules/auth/auth.service.ts
import { createHash, randomBytes } from "node:crypto";
import type { Database } from "../../db/client.js";
import { UnauthorizedError, ValidationError } from "../../shared/errors.js";
import type { Actor, AuditService } from "../audit/audit.service.js";
import type { UserRepository } from "../users/user.repository.js";
import { hashPassword, verifyPassword } from "./password.js";
import type { SessionRepository, SessionUser } from "./session.repository.js";

const HOUR = 3_600_000;
export const SESSION_LIFETIME_MS = 12 * HOUR;
const IDLE_LIMIT_MS = 2 * HOUR;
const TOUCH_EVERY_MS = 5 * 60_000;

/** Only the hash is stored, so a leaked database does not hand out live sessions. */
const hashToken = (token: string): string => createHash("sha256").update(token).digest("hex");
const idleSince = (): Date => new Date(Date.now() - IDLE_LIMIT_MS);

export class AuthService {
  // compared against when the username is unknown, so that both answers take the same time
  private readonly decoyHash = hashPassword(randomBytes(16).toString("hex"));

  constructor(
    private readonly db: Database,
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly audit: AuditService,
  ) {}

  async login(username: string, password: string, ip: string | null): Promise<string> {
    const user = await this.users.findByUsername(username);
    const matches = await verifyPassword(password, user?.passwordHash ?? (await this.decoyHash));
    if (!user || !matches || !user.isActive) {
      await this.audit.record({ id: null, name: username.slice(0, 60), ip }, { action: "auth.login_failed" });
      throw new UnauthorizedError("نام کاربری یا رمز درست نیست.");
    }
    const token = randomBytes(32).toString("base64url");
    await this.sessions.removeStale(idleSince());
    await this.sessions.create(hashToken(token), user.id, new Date(Date.now() + SESSION_LIFETIME_MS));
    await this.users.update(user.id, { lastLoginAt: new Date() });
    await this.audit.record({ id: user.id, name: user.displayName, ip }, { action: "auth.login" });
    return token;
  }

  async authenticate(token: string): Promise<SessionUser | null> {
    const hash = hashToken(token);
    const session = await this.sessions.findUser(hash, idleSince());
    if (session && Date.now() - session.lastSeenAt.getTime() > TOUCH_EVERY_MS) await this.sessions.touch(hash);
    return session?.user ?? null;
  }

  logout(token: string): Promise<void> {
    return this.sessions.remove(hashToken(token));
  }

  /** Signs the person out everywhere except the browser they are using now. */
  async changePassword(actor: Actor & { id: string }, token: string, current: string, next: string): Promise<void> {
    const user = await this.users.findById(actor.id);
    if (!user || !(await verifyPassword(current, user.passwordHash))) throw new ValidationError("رمز فعلی درست نیست.", "currentPassword");
    if (current === next) throw new ValidationError("رمز تازه باید با رمز فعلی فرق داشته باشد.", "newPassword");
    const passwordHash = await hashPassword(next);
    await this.db.transaction(async (tx) => {
      await this.users.update(user.id, { passwordHash, mustChangePassword: false }, tx);
      await this.sessions.removeAllOf(user.id, tx, hashToken(token));
      await this.audit.record(actor, { action: "auth.password_changed" }, tx);
    });
  }
}
