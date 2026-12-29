// web/features/admin/PartnerTable.tsx
"use client";

import { formatDate, toPersianDigits } from "@/lib/format";
import { PARTNER_KINDS, type Partner, type Role } from "@/lib/types";
import styles from "./Panel.module.css";
import { SubmissionRow } from "./SubmissionRow";

export function PartnerTable({ items, role }: { items: Partner[]; role: Role }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          {["مجموعه", "رابط", "نوع همکاری", "تاریخ", "وضعیت", "بیشتر"].map((title) => (
            <th key={title}>{title}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((partner) => (
          <SubmissionRow
            key={partner.id}
            path={`/admin/partners/${partner.id}`}
            name={partner.company}
            status={partner.status}
            note={partner.note}
            role={role}
            cells={[
              <b key="company">{partner.company}</b>,
              <span key="contact">
                {partner.contactName}
                <small>{toPersianDigits(partner.phone)}</small>
              </span>,
              PARTNER_KINDS[partner.kind],
              formatDate(partner.createdAt),
            ]}
          >
            <p>
              ایمیل: <a href={`mailto:${partner.email}`}>{partner.email}</a>
            </p>
            <p>{partner.message ?? "توضیحی ننوشته‌اند."}</p>
          </SubmissionRow>
        ))}
      </tbody>
    </table>
  );
}
