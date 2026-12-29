// web/features/join/FormParts.tsx
import { useEffect, useRef } from "react";
import type { SubmitState } from "@/lib/use-submit";
import styles from "./Join.module.css";

/** Out of sight and out of the tab order: only a bot fills it in. */
export function Honeypot() {
  return (
    <div className={styles.trap} aria-hidden="true">
      <input name="website" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

export function SubmitRow({ state }: { state: SubmitState }) {
  return (
    <div className={styles.wide}>
      <p className={styles.error} role="alert">
        {state.message}
      </p>
      <button className="btn navy" disabled={state.pending}>
        {state.pending ? "در حال ارسال…" : "ارسال درخواست"}
      </button>
    </div>
  );
}

export function Done({ children }: { children: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.focus(), []);
  return (
    <div ref={box} className={styles.done} role="status" tabIndex={-1}>
      <h3>درخواست شما ارسال شد</h3>
      <p>{children}</p>
    </div>
  );
}
