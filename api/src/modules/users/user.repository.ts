// api/src/modules/users/user.repository.ts
import { and, asc, count, eq, sql } from "drizzle-orm";
import type { Database, Executor, Transaction } from "../../db/client.js";
import { users } from "../../db/schema.js";

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type PublicUser = Omit<User, "passwordHash">;

const USER_ROLES_LOCK = 7_420_001;

export class UserRepository {
  constructor(private readonly db: Database) {}

  async findByUsername(username: string): Promise<User | null> {
    const [row] = await this.db.select().from(users).where(eq(users.username, username.toLowerCase())).limit(1);
    return row ?? null;
  }
  async findById(id: string, executor: Executor = this.db): Promise<User | null> {
    const [row] = await executor.select().from(users).where(eq(users.id, id)).limit(1);
    return row ?? null;
  }
  list(): Promise<User[]> {
    return this.db.select().from(users).orderBy(asc(users.createdAt));
  }
  async insert(values: NewUser, executor: Executor = this.db): Promise<User> {
    const [row] = await executor.insert(users).values(values).returning();
    if (!row) throw new Error("Insert returned no row");
    return row;
  }
  async update(id: string, values: Partial<NewUser>, executor: Executor = this.db): Promise<void> {
    await executor.update(users).set(values).where(eq(users.id, id));
  }
  async remove(id: string, executor: Executor = this.db): Promise<void> {
    await executor.delete(users).where(eq(users.id, id));
  }

  /** Changes to roles run one at a time, so two owners cannot demote each other at once. */
  async lockRoles(tx: Transaction): Promise<void> {
    await tx.execute(sql`select pg_advisory_xact_lock(${USER_ROLES_LOCK})`);
  }
  async countActiveOwners(executor: Executor): Promise<number> {
    const [row] = await executor.select({ n: count() }).from(users).where(and(eq(users.role, "owner"), eq(users.isActive, true)));
    return row?.n ?? 0;
  }
}
