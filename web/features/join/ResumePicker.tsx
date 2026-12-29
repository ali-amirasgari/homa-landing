// web/features/join/ResumePicker.tsx
"use client";

import { useState } from "react";
import { MAX_RESUME_BYTES } from "./form-tools";
import styles from "./Join.module.css";

export function resumeProblem(file: File | null): string | null {
  if (!file) return "فایل رزومه را انتخاب کنید، یا به‌جای آن انگیزه‌نامه بنویسید.";
  if (file.type !== "application/pdf") return "رزومه باید فایل PDF باشد.";
  if (file.size > MAX_RESUME_BYTES) return "حجم رزومه باید کمتر از ۵ مگابایت باشد.";
  return null;
}

export function ResumePicker({ file, onPick, error }: { file: File | null; onPick: (file: File | null) => void; error?: string }) {
  const [isOver, setIsOver] = useState(false);
  return (
    <div className={styles.wide}>
      <label className={`${styles.drop} ${isOver ? styles.dropActive : ""}`} onDragOver={() => setIsOver(true)} onDragLeave={() => setIsOver(false)} onDrop={() => setIsOver(false)}>
        {/* no name: the form adds the file itself, only when a resume is wanted */}
        <input type="file" accept="application/pdf" aria-label="فایل رزومه" aria-invalid={Boolean(error)} aria-describedby={error ? "resume-error" : undefined} onChange={(event) => onPick(event.target.files?.[0] ?? null)} />
        <b>{file?.name ?? "انتخاب فایل رزومه"}</b>
        <small>PDF تا ۵ مگابایت</small>
      </label>
      {error && (
        <p id="resume-error" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
