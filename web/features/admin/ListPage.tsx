// web/features/admin/ListPage.tsx: the frame shared by both lists of requests
import Form from "next/form";
import type { ReactNode } from "react";
import { formatNumber } from "@/lib/format";
import { STATUSES, type Page } from "@/lib/types";
import { Pagination } from "./Pagination";
import styles from "./Panel.module.css";
import { readText, type PageQuery } from "./query";

interface ListPageProps {
  title: string;
  counts: { total: number; new: number };
  list: Page<unknown>;
  query: PageQuery;
  searchLabel: string;
  children: ReactNode;
}

export function ListPage({ title, counts, list, query, searchLabel, children }: ListPageProps) {
  const q = readText(query, "q");
  const status = readText(query, "status");
  return (
    <>
      <div className={styles.titleRow}>
        <h1>{title}</h1>
        <p>
          {formatNumber(counts.total)} درخواست، {formatNumber(counts.new)} مورد جدید
        </p>
      </div>
      <Form key={`${q}|${status}`} className={styles.filters} action="" role="search">
        <input type="search" name="q" defaultValue={q} placeholder={searchLabel} aria-label={`جست‌وجوی ${searchLabel}`} maxLength={100} />
        <select name="status" defaultValue={status} aria-label="وضعیت">
          <option value="">همه‌ی وضعیت‌ها</option>
          {Object.entries(STATUSES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button className="btn navy small">جست‌وجو</button>
      </Form>
      {list.items.length ? children : <p>{q || status ? "درخواستی با این مشخصات پیدا نشد. جست‌وجو یا وضعیت را تغییر دهید." : "هنوز درخواستی نرسیده است."}</p>}
      <Pagination page={list.page} pages={list.pages} query={query} />
    </>
  );
}
