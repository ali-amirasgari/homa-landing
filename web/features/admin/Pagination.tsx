// web/features/admin/Pagination.tsx
import Link from "next/link";
import { formatNumber } from "@/lib/format";
import styles from "./Panel.module.css";
import { toApiQuery, type PageQuery } from "./query";

export function Pagination({ page, pages, query }: { page: number; pages: number; query: PageQuery }) {
  if (pages <= 1) return null;
  return (
    <nav className={styles.pagination} aria-label="صفحه‌ها">
      {page > 1 && <Link href={`?${toApiQuery(query, page - 1)}`}>صفحه‌ی قبل</Link>}
      <span>
        {formatNumber(page)} از {formatNumber(pages)}
      </span>
      {page < pages && <Link href={`?${toApiQuery(query, page + 1)}`}>صفحه‌ی بعد</Link>}
    </nav>
  );
}
