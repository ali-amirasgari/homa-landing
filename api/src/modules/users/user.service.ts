// api/src/modules/users/user.service.ts
import type { Database, Transaction } from "../../db/client.js";
import { isUniqueViolation } from "../../shared/database.js";
import { ConflictError, NotFoundError } from "../../shared/errors.js";
import type { Actor, AuditEntry, AuditService } from "../audit/audit.service.js";
import { hashPassword } from "../auth/password.js";
import type { SessionRepository } from "../auth/session.repository.js";
import type { PublicUser, User, UserRepository } from "./user.repository.js";
import type { CreateUserInput, UpdateUserInput } from "./user.validation.js";

const toPublic = ({ passwordHash: _passwordHash, ...user }: User): PublicUser => user;

export class UserService {
  constructor(
    private readonly db: Database,
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly audit: AuditService,
  ) {}

  async list(): Promise<PublicUser[]> {
    return (await this.users.list()).map(toPublic);
  }

  /** The new user has to replace this password at the first sign-in. */
  async create(actor: Actor, input: CreateUserInput): Promise<PublicUser> {
    const { password, ...rest } = input;
    const passwordHash = await hashPassword(password);
    try {
      return await this.db.transaction(async (tx) => {
        const user = await this.users.insert({ ...rest, passwordHash }, tx);
        await this.audit.record(actor, { action: "user.created", target: user.username, detail: { role: user.role } }, tx);
        return toPublic(user);
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictError("این نام کاربری قبلاً ثبت شده است.", "username");
      throw error;
    }
  }

  update(actor: Actor, id: string, input: UpdateUserInput): Promise<void> {
    return this.change(actor, id, async (user, tx) => {
      const losesAccess = (input.role !== undefined && input.role !== user.role) || input.isActive === false;
      if (user.id === actor.id && losesAccess) throw new ConflictError("نقش یا دسترسی خودتان را نمی‌توانید تغییر دهید.");
      await this.users.update(id, input, tx);
      if (losesAccess) await this.sessions.removeAllOf(id, tx);
      return { action: "user.updated", target: user.username, detail: { ...input } };
    });
  }

  async resetPassword(actor: Actor, id: string, password: string): Promise<void> {
    const passwordHash = await hashPassword(password);
    await this.change(actor, id, async (user, tx) => {
      if (user.id === actor.id) throw new ConflictError("رمز خودتان را از بخش «حساب من» عوض کنید.");
      await this.users.update(id, { passwordHash, mustChangePassword: true }, tx);
      await this.sessions.removeAllOf(id, tx);
      return { action: "user.password_reset", target: user.username };
    });
  }

  remove(actor: Actor, id: string): Promise<void> {
    return this.change(actor, id, async (user, tx) => {
      if (user.id === actor.id) throw new ConflictError("حساب خودتان را نمی‌توانید حذف کنید.");
      await this.users.remove(id, tx);
      return { action: "user.deleted", target: user.username };
    });
  }

  /** Template for every change to an existing user: lock, change, check that an owner is left, log. */
  private change(actor: Actor, id: string, apply: (user: User, tx: Transaction) => Promise<AuditEntry>): Promise<void> {
    return this.db.transaction(async (tx) => {
      await this.users.lockRoles(tx);
      const user = await this.users.findById(id, tx);
      if (!user) throw new NotFoundError("این کاربر پیدا نشد.");
      const entry = await apply(user, tx);
      if ((await this.users.countActiveOwners(tx)) === 0) throw new ConflictError("دست‌کم یک مدیر فعال باید باقی بماند.");
      await this.audit.record(actor, entry, tx);
    });
  }
}
