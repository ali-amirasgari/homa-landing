// api/src/modules/applicants/applicant.repository.ts
import { and, count, desc, eq, ilike, or } from "drizzle-orm";
import type { Database, Executor } from "../../db/client.js";
import { applicants, type SubmissionStatus } from "../../db/schema.js";
import { contains, PAGE_SIZE } from "../../shared/database.js";
import type { ListQuery, ReviewInput } from "../../shared/validation.js";

export type Applicant = typeof applicants.$inferSelect;
export type NewApplicant = typeof applicants.$inferInsert;

export class ApplicantRepository {
  constructor(private readonly db: Database) {}

  async insert(values: NewApplicant): Promise<void> {
    await this.db.insert(applicants).values(values);
  }
  async findById(id: string): Promise<Applicant | null> {
    const [row] = await this.db.select().from(applicants).where(eq(applicants.id, id)).limit(1);
    return row ?? null;
  }
  async search({ q, status, page }: ListQuery): Promise<{ rows: Applicant[]; total: number }> {
    const text = q ? contains(q) : null;
    const where = and(
      status ? eq(applicants.status, status) : undefined,
      text ? or(ilike(applicants.fullName, text), ilike(applicants.phone, text), ilike(applicants.email, text), ilike(applicants.education, text)) : undefined,
    );
    const [rows, [total]] = await Promise.all([
      this.db.select().from(applicants).where(where).orderBy(desc(applicants.createdAt), desc(applicants.id)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
      this.db.select({ n: count() }).from(applicants).where(where),
    ]);
    return { rows, total: total?.n ?? 0 };
  }
  async update(id: string, values: ReviewInput, executor: Executor): Promise<Applicant | null> {
    const [row] = await executor.update(applicants).set(values).where(eq(applicants.id, id)).returning();
    return row ?? null;
  }
  async remove(id: string, executor: Executor): Promise<Applicant | null> {
    const [row] = await executor.delete(applicants).where(eq(applicants.id, id)).returning();
    return row ?? null;
  }
  async countByStatus(status?: SubmissionStatus): Promise<number> {
    const [row] = await this.db.select({ n: count() }).from(applicants).where(status ? eq(applicants.status, status) : undefined);
    return row?.n ?? 0;
  }
}
