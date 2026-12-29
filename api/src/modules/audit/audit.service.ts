// api/src/modules/audit/audit.service.ts
import { count, desc } from "drizzle-orm";
import type { Database, Executor } from "../../db/client.js";
import { auditLogs } from "../../db/schema.js";
import { PAGE_SIZE, toPage, type Page } from "../../shared/database.js";

export const AUDIT_ACTIONS = [
  "auth.login",
  "auth.login_failed",
  "auth.password_changed",
  "applicant.reviewed",
  "applicant.deleted",
  "applicant.resume_downloaded",
  "partner.reviewed",
  "partner.deleted",
  "user.created",
  "user.updated",
  "user.password_reset",
  "user.deleted",
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

/** Who is acting, and from where. Passed from the controller down to the services. */
export interface Actor {
  id: string | null;
  name: string;
  ip: string | null;
}
export interface AuditEntry {
  action: AuditAction;
  target?: string;
  detail?: Record<string, string | boolean>;
}
export type AuditRecord = Omit<typeof auditLogs.$inferSelect, "actorId">;

export class AuditService {
  constructor(private readonly db: Database) {}

  /** Pass a transaction to commit the entry together with the change it describes. */
  async record(actor: Actor, entry: AuditEntry, executor: Executor = this.db): Promise<void> {
    await executor.insert(auditLogs).values({ actorId: actor.id, actorName: actor.name, ip: actor.ip, ...entry });
  }

  async list(page: number): Promise<Page<AuditRecord>> {
    const [rows, [total]] = await Promise.all([
      this.db.select().from(auditLogs).orderBy(desc(auditLogs.id)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
      this.db.select({ n: count() }).from(auditLogs),
    ]);
    return toPage(rows.map(({ actorId: _actorId, ...row }) => row), page, total?.n ?? 0);
  }
}
