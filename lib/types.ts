// lib/types.ts: labels for the values in the database, and the shapes the browser code works with.
// Only types come from server/, so none of its code reaches the browser.
import type { ApplicantView } from "@/server/modules/applicants/applicant.service";
import type { AuditRecord } from "@/server/modules/audit/audit.service";
import type { SessionUser } from "@/server/modules/auth/session.repository";
import type { Partner } from "@/server/modules/partners/partner.repository";
import type { PublicUser } from "@/server/modules/users/user.repository";
import type { Role, SubmissionStatus } from "@/server/db/schema";
import type { Page } from "@/server/shared/database";

export const STATUSES = { new: "جدید", reviewing: "در حال بررسی", accepted: "پذیرفته", rejected: "رد شده" } as const satisfies Record<SubmissionStatus, string>;
export const SKILLS = { code: "برنامه‌نویسی", ai: "هوش مصنوعی و داده", design: "طراحی", product: "محصول", business: "کسب‌وکار", other: "سایر" } as const satisfies Record<ApplicantView["skill"], string>;
export const PARTNER_KINDS = { sponsor: "حمایت مالی", challenge: "طرح مسئله", invest: "سرمایه‌گذاری روی ایده‌ها", other: "سایر" } as const satisfies Record<Partner["kind"], string>;
export const ROLES = { owner: "مدیر", editor: "بررسی‌کننده", viewer: "بیننده" } as const satisfies Record<Role, string>;

export type { AuditRecord, Page, Partner, Role, SubmissionStatus };
export type Applicant = ApplicantView;
export type CurrentUser = SessionUser;
export type PanelUser = PublicUser;

export interface ApiErrorBody {
  message: string;
  fields: Record<string, string>;
}
