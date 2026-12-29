// api/src/modules/partners/partner.repository.ts
import { and, count, desc, eq, ilike, or } from "drizzle-orm";
import type { Database, Executor } from "../../db/client.js";
import { partners, type SubmissionStatus } from "../../db/schema.js";
import { contains, PAGE_SIZE } from "../../shared/database.js";
import type { ListQuery, ReviewInput } from "../../shared/validation.js";

export type Partner = typeof partners.$inferSelect;
export type NewPartner = typeof partners.$inferInsert;

export class PartnerRepository {
  constructor(private readonly db: Database) {}

  async insert(values: NewPartner): Promise<void> {
    await this.db.insert(partners).values(values);
  }
  async search({ q, status, page }: ListQuery): Promise<{ rows: Partner[]; total: number }> {
    const text = q ? contains(q) : null;
    const where = and(
      status ? eq(partners.status, status) : undefined,
      text ? or(ilike(partners.company, text), ilike(partners.contactName, text), ilike(partners.phone, text), ilike(partners.email, text)) : undefined,
    );
    const [rows, [total]] = await Promise.all([
      this.db.select().from(partners).where(where).orderBy(desc(partners.createdAt), desc(partners.id)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
      this.db.select({ n: count() }).from(partners).where(where),
    ]);
    return { rows, total: total?.n ?? 0 };
  }
  async update(id: string, values: ReviewInput, executor: Executor): Promise<Partner | null> {
    const [row] = await executor.update(partners).set(values).where(eq(partners.id, id)).returning();
    return row ?? null;
  }
  async remove(id: string, executor: Executor): Promise<Partner | null> {
    const [row] = await executor.delete(partners).where(eq(partners.id, id)).returning();
    return row ?? null;
  }
  async countByStatus(status?: SubmissionStatus): Promise<number> {
    const [row] = await this.db.select({ n: count() }).from(partners).where(status ? eq(partners.status, status) : undefined);
    return row?.n ?? 0;
  }
}
