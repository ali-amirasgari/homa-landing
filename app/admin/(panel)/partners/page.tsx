// app/admin/(panel)/partners/page.tsx
import { ListPage } from "@/features/admin/ListPage";
import { PartnerTable } from "@/features/admin/PartnerTable";
import type { PageQuery } from "@/features/admin/query";
import { listPartners, requireUser } from "@/server/panel";

export const metadata = { title: "همکاری" };

export default async function PartnersPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const [user, { list, counts }] = await Promise.all([requireUser("submissions:read"), listPartners(query)]);
  return (
    <ListPage title="درخواست‌های همکاری" counts={counts} list={list} query={query} searchLabel="نام مجموعه، رابط، شماره یا ایمیل">
      <PartnerTable items={list.items} role={user.role} />
    </ListPage>
  );
}
