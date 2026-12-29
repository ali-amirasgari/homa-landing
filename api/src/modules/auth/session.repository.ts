// api/src/modules/auth/session.repository.ts
import { and, eq, gt, lt, ne, or } from "drizzle-orm";
import type { Database, Executor } from "../../db/client.js";
import { sessions, users } from "../../db/schema.js";

export type SessionUser = Pick<typeof users.$inferSelect, "id" | "username" | "displayName" | "role" | "mustChangePassword">;

export class SessionRepository {
  constructor(private readonly db: Database) {}

  async create(tokenHash: string, userId: string, expiresAt: Date): Promise<void> {
    await this.db.insert(sessions).values({ tokenHash, userId, expiresAt });
  }

  /** Only a live session of an active user counts. */
  async findUser(tokenHash: string, activeSince: Date): Promise<{ user: SessionUser; lastSeenAt: Date } | null> {
    const [row] = await this.db
      .select({
        user: { id: users.id, username: users.username, displayName: users.displayName, role: users.role, mustChangePassword: users.mustChangePassword },
        lastSeenAt: sessions.lastSeenAt,
      })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date()), gt(sessions.lastSeenAt, activeSince), eq(users.isActive, true)))
      .limit(1);
    return row ?? null;
  }

  async touch(tokenHash: string): Promise<void> {
    await this.db.update(sessions).set({ lastSeenAt: new Date() }).where(eq(sessions.tokenHash, tokenHash));
  }
  async remove(tokenHash: string): Promise<void> {
    await this.db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  }
  async removeStale(activeSince: Date): Promise<void> {
    await this.db.delete(sessions).where(or(lt(sessions.expiresAt, new Date()), lt(sessions.lastSeenAt, activeSince)));
  }
  async removeAllOf(userId: string, executor: Executor = this.db, exceptTokenHash?: string): Promise<void> {
    await executor.delete(sessions).where(and(eq(sessions.userId, userId), exceptTokenHash ? ne(sessions.tokenHash, exceptTokenHash) : undefined));
  }
}
