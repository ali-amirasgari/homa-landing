// web/app/admin/(panel)/applicants/page.tsx
import { ApplicantTable } from "@/features/admin/ApplicantTable";
import { ListPage } from "@/features/admin/ListPage";
import { toApiQuery, type PageQuery } from "@/features/admin/query";
import { readPanel, requireUser } from "@/lib/api-server";
import type { Applicant, Page, Summary } from "@/lib/types";

export const metadata = { title: "دانشجویان" };

export default async function ApplicantsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const [user, query] = await Promise.all([requireUser("submissions:read"), searchParams]);
  const [list, summary] = await Promise.all([readPanel<Page<Applicant>>(`/applicants?${toApiQuery(query)}`), readPanel<Summary>("/summary")]);
  return (
    <ListPage title="دانشجویان" counts={summary.applicants} list={list} query={query} searchLabel="نام، شماره، ایمیل یا دانشگاه">
      <ApplicantTable items={list.items} role={user.role} />
    </ListPage>
  );
}
