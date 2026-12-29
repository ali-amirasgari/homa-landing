// web/features/admin/ConfirmButton.tsx
"use client";

import { useState } from "react";
import styles from "./Panel.module.css";

interface ConfirmButtonProps {
  label: string;
  confirmLabel: string;
  disabled?: boolean;
  onConfirm: () => void;
}

/** Asks once more in place, for actions that cannot be undone. */
export function ConfirmButton({ label, confirmLabel, disabled, onConfirm }: ConfirmButtonProps) {
  const [isAsking, setIsAsking] = useState(false);
  if (!isAsking) {
    return (
      <button type="button" className={`${styles.textButton} ${styles.danger}`} disabled={disabled} onClick={() => setIsAsking(true)}>
        {label}
      </button>
    );
  }
  return (
    <>
      <button
        type="button"
        className={`${styles.textButton} ${styles.danger}`}
        disabled={disabled}
        autoFocus
        onClick={() => {
          setIsAsking(false);
          onConfirm();
        }}
      >
        {confirmLabel}
      </button>
      <button type="button" className={styles.textButton} onClick={() => setIsAsking(false)}>
        انصراف
      </button>
    </>
  );
}
