// web/app/error.tsx
"use client";

import styles from "./status.module.css";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className={styles.page}>
      <h1>صفحه باز نشد</h1>
      <p>ارتباط با سرور برقرار نشد. چند لحظه‌ی دیگر دوباره تلاش کنید.</p>
      <button className="btn" type="button" onClick={reset}>
        تلاش دوباره
      </button>
    </main>
  );
}
