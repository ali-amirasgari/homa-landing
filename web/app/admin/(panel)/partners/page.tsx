// web/app/admin/(panel)/partners/page.tsx
import { ListPage } from "@/features/admin/ListPage";
import { PartnerTable } from "@/features/admin/PartnerTable";
import { toApiQuery, type PageQuery } from "@/features/admin/query";
import { readPanel, requireUser } from "@/lib/api-server";
import type { Page, Partner, Summary } from "@/lib/types";

export const metadata = { title: "همکاری" };

export default async function PartnersPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const [user, query] = await Promise.all([requireUser("submissions:read"), searchParams]);
  const [list, summary] = await Promise.all([readPanel<Page<Partner>>(`/partners?${toApiQuery(query)}`), readPanel<Summary>("/summary")]);
  return (
    <ListPage title="درخواست‌های همکاری" counts={summary.partners} list={list} query={query} searchLabel="نام مجموعه، رابط، شماره یا ایمیل">
      <PartnerTable items={list.items} role={user.role} />
    </ListPage>
  );
}
