// web/app/admin/(panel)/activity/page.tsx
import { describeActivity } from "@/features/admin/activity";
import { Pagination } from "@/features/admin/Pagination";
import styles from "@/features/admin/Panel.module.css";
import { readPageNumber, type PageQuery } from "@/features/admin/query";
import { readPanel, requireUser } from "@/lib/api-server";
import { formatDate } from "@/lib/format";
import type { AuditRecord, Page } from "@/lib/types";

export const metadata = { title: "فعالیت‌ها" };

export default async function ActivityPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const [query] = await Promise.all([searchParams, requireUser("audit:read")]);
  const list = await readPanel<Page<AuditRecord>>(`/audit?page=${readPageNumber(query)}`);
  return (
    <>
      <div className={styles.titleRow}>
        <h1>فعالیت‌ها</h1>
        <p>ورودها، دانلود رزومه‌ها و همه‌ی تغییرها اینجا ثبت می‌شود.</p>
      </div>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>زمان</th>
            <th>کاربر</th>
            <th>کار</th>
            <th>نشانی اینترنتی</th>
          </tr>
        </thead>
        <tbody>
          {list.items.map((record) => (
            <tr key={record.id}>
              <td>{formatDate(record.createdAt)}</td>
              <td>{record.actorName}</td>
              <td>{describeActivity(record)}</td>
              <td dir="ltr" className={styles.end}>
                {record.ip}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={list.page} pages={list.pages} query={{}} />
    </>
  );
}
