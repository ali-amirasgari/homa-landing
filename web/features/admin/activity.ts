// web/features/admin/activity.ts
import { ROLES, STATUSES, type AuditRecord } from "@/lib/types";

const ACTIONS: Readonly<Record<string, string>> = {
  "auth.login": "وارد پنل شد",
  "auth.login_failed": "ورود ناموفق",
  "auth.password_changed": "رمز خود را عوض کرد",
  "applicant.reviewed": "درخواست دانشجو را بررسی کرد",
  "applicant.deleted": "درخواست دانشجو را حذف کرد",
  "applicant.resume_downloaded": "رزومه را دانلود کرد",
  "partner.reviewed": "درخواست همکاری را بررسی کرد",
  "partner.deleted": "درخواست همکاری را حذف کرد",
  "user.created": "کاربر ساخت",
  "user.updated": "کاربر را ویرایش کرد",
  "user.password_reset": "رمز کاربر را عوض کرد",
  "user.deleted": "کاربر را حذف کرد",
};
const labelOf = (labels: Readonly<Record<string, string>>, key: unknown): string | null => (typeof key === "string" ? (labels[key] ?? null) : null);

export function describeActivity({ action, target, detail }: AuditRecord): string {
  const extra = [
    labelOf(STATUSES, detail?.status),
    labelOf(ROLES, detail?.role),
    detail?.note ? "یادداشت" : null,
    detail?.isActive === false ? "غیرفعال" : detail?.isActive === true ? "فعال" : null,
  ].filter((part) => part !== null);
  return [ACTIONS[action] ?? action, target, extra.length ? `(${extra.join("، ")})` : null].filter(Boolean).join(" ");
}
