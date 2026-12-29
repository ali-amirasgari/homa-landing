// app/admin/(panel)/applicants/page.tsx
import { ApplicantTable } from "@/features/admin/ApplicantTable";
import { ListPage } from "@/features/admin/ListPage";
import type { PageQuery } from "@/features/admin/query";
import { listApplicants, requireUser } from "@/server/panel";

export const metadata = { title: "دانشجویان" };

export default async function ApplicantsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const [user, { list, counts }] = await Promise.all([requireUser("submissions:read"), listApplicants(query)]);
  return (
    <ListPage title="دانشجویان" counts={counts} list={list} query={query} searchLabel="نام، شماره، ایمیل یا دانشگاه">
      <ApplicantTable items={list.items} role={user.role} />
    </ListPage>
  );
}
