// server/panel.ts: what the panel's pages read. Each function checks access itself, so a page cannot show data it should not.
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { toSearch, type PageQuery } from "@/features/admin/query";
import { can, type Permission } from "@/lib/permissions";
import { getServices } from "./container";
import { readSessionToken } from "./http/session-cookie";
import type { ApplicantView } from "./modules/applicants/applicant.service";
import type { AuditRecord } from "./modules/audit/audit.service";
import type { SessionUser } from "./modules/auth/session.repository";
import type { Partner } from "./modules/partners/partner.repository";
import type { PublicUser } from "./modules/users/user.repository";
import type { Page } from "./shared/database";
import { listQuery, type ListQuery } from "./shared/validation";

export interface SubmissionList<T> {
  list: Page<T>;
  counts: { total: number; new: number };
}

/** Null when nobody is signed in. Asked once per request, however many components need it. */
export const findUser = cache(async (): Promise<SessionUser | null> => {
  const token = readSessionToken(await cookies());
  return token ? getServices().auth.authenticate(token) : null;
});

/** Without a permission it only asks for a signed-in user, which is what the account page needs. */
export async function requireUser(permission?: Permission): Promise<SessionUser> {
  const user = await findUser();
  if (!user) redirect("/admin/login");
  if (permission && user.mustChangePassword) redirect("/admin/account");
  if (permission && !can(user.role, permission)) redirect("/admin/applicants");
  return user;
}

/** Filters come from the address bar: toSearch drops what is not valid, the schema gives them their types. */
const toListQuery = (query: PageQuery): ListQuery => listQuery.parse(Object.fromEntries(new URLSearchParams(toSearch(query))));

export async function listApplicants(query: PageQuery): Promise<SubmissionList<ApplicantView>> {
  await requireUser("submissions:read");
  const { applicants } = getServices();
  const [list, counts] = await Promise.all([applicants.list(toListQuery(query)), applicants.summary()]);
  return { list, counts };
}
export async function listPartners(query: PageQuery): Promise<SubmissionList<Partner>> {
  await requireUser("submissions:read");
  const { partners } = getServices();
  const [list, counts] = await Promise.all([partners.list(toListQuery(query)), partners.summary()]);
  return { list, counts };
}
export async function listUsers(): Promise<PublicUser[]> {
  await requireUser("users:manage");
  return getServices().users.list();
}
export async function listActivity(query: PageQuery): Promise<Page<AuditRecord>> {
  await requireUser("audit:read");
  return getServices().audit.list(toListQuery(query).page);
}
