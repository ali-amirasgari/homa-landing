// web/app/not-found.tsx
import Link from "next/link";
import styles from "./status.module.css";

export const metadata = { title: "صفحه پیدا نشد" };

export default function NotFound() {
  return (
    <main className={styles.page}>
      <h1>این صفحه پیدا نشد</h1>
      <p>شاید نشانی را اشتباه وارد کرده باشید.</p>
      <Link className="btn" href="/">
        بازگشت به صفحه‌ی اصلی
      </Link>
    </main>
  );
}
