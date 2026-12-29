// web/features/admin/ApplicantTable.tsx
"use client";

import { formatDate, toPersianDigits } from "@/lib/format";
import { SKILLS, type Applicant, type Role } from "@/lib/types";
import styles from "./Panel.module.css";
import { SubmissionRow } from "./SubmissionRow";

export function ApplicantTable({ items, role }: { items: Applicant[]; role: Role }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          {["نام", "دانشگاه و رشته", "مهارت", "تاریخ", "وضعیت", "مدارک"].map((title) => (
            <th key={title}>{title}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((applicant) => (
          <SubmissionRow
            key={applicant.id}
            path={`/admin/applicants/${applicant.id}`}
            name={applicant.fullName}
            status={applicant.status}
            note={applicant.note}
            role={role}
            cells={[
              <span key="name">
                <b>{applicant.fullName}</b>
                <small>{toPersianDigits(applicant.phone)}</small>
              </span>,
              applicant.education,
              SKILLS[applicant.skill],
              formatDate(applicant.createdAt),
            ]}
            links={
              applicant.hasResume && (
                <a className={styles.textButton} href={`/api/admin/applicants/${applicant.id}/resume`} download>
                  دانلود رزومه
                </a>
              )
            }
          >
            <p>
              ایمیل: <a href={`mailto:${applicant.email}`}>{applicant.email}</a>
            </p>
            {applicant.portfolioUrl && (
              <p>
                نمونه‌کار:{" "}
                <a href={applicant.portfolioUrl} target="_blank" rel="noopener noreferrer nofollow">
                  {applicant.portfolioUrl}
                </a>
              </p>
            )}
            <p>{applicant.motivation ?? "انگیزه‌نامه ندارد."}</p>
          </SubmissionRow>
        ))}
      </tbody>
    </table>
  );
}
