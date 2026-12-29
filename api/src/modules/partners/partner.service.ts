// api/src/modules/partners/partner.service.ts
import type { Database } from "../../db/client.js";
import { toPage, type Page } from "../../shared/database.js";
import { NotFoundError } from "../../shared/errors.js";
import type { ListQuery, ReviewInput } from "../../shared/validation.js";
import type { Actor, AuditService } from "../audit/audit.service.js";
import type { Partner, PartnerRepository } from "./partner.repository.js";
import type { PartnerInput } from "./partner.validation.js";

export class PartnerService {
  constructor(
    private readonly db: Database,
    private readonly partners: PartnerRepository,
    private readonly audit: AuditService,
  ) {}

  request(input: PartnerInput): Promise<void> {
    return this.partners.insert(input);
  }

  async list(query: ListQuery): Promise<Page<Partner>> {
    const { rows, total } = await this.partners.search(query);
    return toPage(rows, query.page, total);
  }

  async review(actor: Actor, id: string, input: ReviewInput): Promise<void> {
    await this.db.transaction(async (tx) => {
      const partner = await this.partners.update(id, input, tx);
      if (!partner) throw new NotFoundError();
      await this.audit.record(actor, { action: "partner.reviewed", target: partner.company, detail: input.status ? { status: input.status } : { note: true } }, tx);
    });
  }

  async remove(actor: Actor, id: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      if (!(await this.partners.remove(id, tx))) throw new NotFoundError();
      await this.audit.record(actor, { action: "partner.deleted", target: id }, tx);
    });
  }

  async summary(): Promise<{ total: number; new: number }> {
    const [total, fresh] = await Promise.all([this.partners.countByStatus(), this.partners.countByStatus("new")]);
    return { total, new: fresh };
  }
}
