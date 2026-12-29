// web/lib/types.ts: what the API sends and accepts
export const STATUSES = { new: "جدید", reviewing: "در حال بررسی", accepted: "پذیرفته", rejected: "رد شده" } as const;
export const SKILLS = { code: "برنامه‌نویسی", ai: "هوش مصنوعی و داده", design: "طراحی", product: "محصول", business: "کسب‌وکار", other: "سایر" } as const;
export const PARTNER_KINDS = { sponsor: "حمایت مالی", challenge: "طرح مسئله", invest: "سرمایه‌گذاری روی ایده‌ها", other: "سایر" } as const;
export const ROLES = { owner: "مدیر", editor: "بررسی‌کننده", viewer: "بیننده" } as const;

export type SubmissionStatus = keyof typeof STATUSES;
export type Skill = keyof typeof SKILLS;
export type PartnerKind = keyof typeof PARTNER_KINDS;
export type Role = keyof typeof ROLES;

interface Submission {
  id: string;
  phone: string;
  email: string;
  status: SubmissionStatus;
  note: string | null;
  createdAt: string;
}
export interface Applicant extends Submission {
  fullName: string;
  education: string;
  skill: Skill;
  motivation: string | null;
  portfolioUrl: string | null;
  hasResume: boolean;
}
export interface Partner extends Submission {
  company: string;
  contactName: string;
  kind: PartnerKind;
  message: string | null;
}
export interface Page<T> {
  items: T[];
  page: number;
  pages: number;
  total: number;
}
export interface Summary {
  applicants: { total: number; new: number };
  partners: { total: number; new: number };
}
export interface CurrentUser {
  id: string;
  username: string;
  displayName: string;
  role: Role;
  mustChangePassword: boolean;
}
export interface PanelUser extends CurrentUser {
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}
export interface AuditRecord {
  id: number;
  actorName: string;
  action: string;
  target: string | null;
  detail: Record<string, string | boolean> | null;
  ip: string | null;
  createdAt: string;
}
export interface ApiErrorBody {
  message: string;
  fields: Record<string, string>;
}
