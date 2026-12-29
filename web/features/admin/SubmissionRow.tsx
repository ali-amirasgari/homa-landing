// web/features/admin/SubmissionRow.tsx
"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type ReactNode } from "react";
import { callApi } from "@/lib/api-client";
import { can } from "@/lib/permissions";
import { STATUSES, type Role, type SubmissionStatus } from "@/lib/types";
import { useSubmit } from "@/lib/use-submit";
import { ConfirmButton } from "./ConfirmButton";
import styles from "./Panel.module.css";

interface SubmissionRowProps {
  /** For example /admin/applicants/<id>. */
  path: string;
  name: string;
  status: SubmissionStatus;
  note: string | null;
  role: Role;
  cells: readonly ReactNode[];
  links?: ReactNode;
  children: ReactNode;
}

const isStatus = (value: string): value is SubmissionStatus => value in STATUSES;

/** One request: status in the row, everything else opens below it. */
export function SubmissionRow({ path, name, status, note, role, cells, links, children }: SubmissionRowProps) {
  const router = useRouter();
  const noteId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState(note ?? "");
  const { state, run } = useSubmit();
  const canReview = can(role, "submissions:review");

  const send = async (options: Parameters<typeof callApi>[1]): Promise<void> => {
    const result = await run(() => callApi(path, options));
    if (result?.ok) router.refresh();
  };

  return (
    <>
      <tr>
        {cells.map((cell, i) => (
          <td key={i}>{cell}</td>
        ))}
        <td>
          {canReview ? (
            <select value={status} aria-label={`وضعیت ${name}`} disabled={state.pending} onChange={({ target }) => isStatus(target.value) && void send({ method: "PATCH", json: { status: target.value } })}>
              {Object.entries(STATUSES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          ) : (
            STATUSES[status]
          )}
          {state.message && (
            <p className={styles.error} role="alert">
              {state.message}
            </p>
          )}
        </td>
        <td>
          <div className={styles.actions}>
            {links}
            <button type="button" className={styles.textButton} aria-expanded={isOpen} aria-label={`${isOpen ? "بستن" : "جزئیات"} ${name}`} onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? "بستن" : "جزئیات"}
            </button>
          </div>
        </td>
      </tr>
      {isOpen && (
        <tr className={styles.detailRow}>
          <td className={styles.detailCell} colSpan={cells.length + 2}>
            <div className={styles.detail}>
              {children}
              {canReview ? (
                <div>
                  <label htmlFor={noteId}>یادداشت تیم</label>
                  <textarea id={noteId} value={draft} maxLength={2000} onChange={(event) => setDraft(event.target.value)} />
                </div>
              ) : (
                note && <p>یادداشت تیم: {note}</p>
              )}
              <div className={styles.actions}>
                {canReview && (
                  <button type="button" className={styles.textButton} disabled={state.pending || draft.trim() === (note ?? "")} onClick={() => void send({ method: "PATCH", json: { note: draft } })}>
                    ذخیره‌ی یادداشت
                  </button>
                )}
                {can(role, "submissions:delete") && <ConfirmButton label="حذف درخواست" confirmLabel="برای همیشه حذف شود" disabled={state.pending} onConfirm={() => void send({ method: "DELETE" })} />}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
