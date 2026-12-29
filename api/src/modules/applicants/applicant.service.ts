// api/src/modules/applicants/applicant.service.ts
import type { Readable } from "node:stream";
import type { Database } from "../../db/client.js";
import { isUniqueViolation, toPage, type Page } from "../../shared/database.js";
import { ConflictError, NotFoundError, ValidationError } from "../../shared/errors.js";
import type { ListQuery, ReviewInput } from "../../shared/validation.js";
import type { Actor, AuditService } from "../audit/audit.service.js";
import type { FileStorage } from "../files/file-storage.js";
import type { Applicant, ApplicantRepository } from "./applicant.repository.js";
import { isPdf, MIN_MOTIVATION_LENGTH, type ApplicantInput } from "./applicant.validation.js";

export type ApplicantView = Omit<Applicant, "resumeKey" | "resumeSize"> & { hasResume: boolean };

/** The storage key stays on the server. */
const toView = ({ resumeKey, resumeSize: _resumeSize, ...applicant }: Applicant): ApplicantView => ({ ...applicant, hasResume: resumeKey !== null });

export class ApplicantService {
  constructor(
    private readonly db: Database,
    private readonly applicants: ApplicantRepository,
    private readonly files: FileStorage,
    private readonly audit: AuditService,
  ) {}

  /** A resume or a letter of motivation is enough; both are welcome. */
  async apply(input: ApplicantInput, resume: Buffer | null): Promise<void> {
    if (resume && !isPdf(resume)) throw new ValidationError("رزومه باید فایل PDF باشد.", "resume");
    if (!resume && (input.motivation?.length ?? 0) < MIN_MOTIVATION_LENGTH) {
      throw new ValidationError("رزومه بفرستید یا انگیزه‌نامه‌ای در حد دو سه جمله بنویسید.", "motivation");
    }
    const resumeKey = resume ? await this.files.save(resume) : null;
    try {
      await this.applicants.insert({ ...input, resumeKey, resumeSize: resume?.length ?? null });
    } catch (error) {
      if (resumeKey) await this.files.remove(resumeKey);
      if (isUniqueViolation(error)) throw new ConflictError("با این شماره قبلاً درخواست ثبت شده است.", "phone");
      throw error;
    }
  }

  async list(query: ListQuery): Promise<Page<ApplicantView>> {
    const { rows, total } = await this.applicants.search(query);
    return toPage(rows.map(toView), query.page, total);
  }

  async review(actor: Actor, id: string, input: ReviewInput): Promise<void> {
    await this.db.transaction(async (tx) => {
      const applicant = await this.applicants.update(id, input, tx);
      if (!applicant) throw new NotFoundError();
      await this.audit.record(actor, { action: "applicant.reviewed", target: applicant.fullName, detail: input.status ? { status: input.status } : { note: true } }, tx);
    });
  }

  async openResume(actor: Actor, id: string): Promise<{ name: string; size: number; content: Readable }> {
    const applicant = await this.applicants.findById(id);
    if (!applicant?.resumeKey) throw new NotFoundError("برای این درخواست رزومه‌ای ثبت نشده است.");
    const content = await this.files.read(applicant.resumeKey);
    await this.audit.record(actor, { action: "applicant.resume_downloaded", target: applicant.fullName });
    return { name: applicant.fullName, size: applicant.resumeSize ?? 0, content };
  }

  /** Removes the person's data and file for good, for example when they ask for it. */
  async remove(actor: Actor, id: string): Promise<void> {
    const removed = await this.db.transaction(async (tx) => {
      const applicant = await this.applicants.remove(id, tx);
      if (!applicant) throw new NotFoundError();
      await this.audit.record(actor, { action: "applicant.deleted", target: id }, tx);
      return applicant;
    });
    if (removed.resumeKey) await this.files.remove(removed.resumeKey);
  }

  async summary(): Promise<{ total: number; new: number }> {
    const [total, fresh] = await Promise.all([this.applicants.countByStatus(), this.applicants.countByStatus("new")]);
    return { total, new: fresh };
  }
}
