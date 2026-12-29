// web/features/landing/Header.tsx
"use client";

import { useEffect, useState } from "react";
import { Brand } from "@/components/Brand";
import styles from "./Header.module.css";

const HEIGHT = 80;

/** Clear over the night sky, white over the pages between the opening and the closing. */
export function Header() {
  const [isOverPage, setIsOverPage] = useState(false);

  useEffect(() => {
    const update = (): void => {
      const start = document.getElementById("today")?.getBoundingClientRect().top ?? Infinity;
      const end = document.getElementById("closing")?.getBoundingClientRect().top ?? Infinity;
      setIsOverPage(start < HEIGHT * 0.6 && end > HEIGHT * 0.6);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  return (
    <header className={`${styles.header} ${isOverPage ? styles.onPage : ""}`}>
      <Brand tagline="هکاتون استعدادهای خلاق" href="#opening" />
      <nav className={styles.nav} aria-label="بخش‌های صفحه">
        <a href="#homa">هما چیست</a>
        <a href="#prizes">جوایز</a>
        <a href="#partners">برای کسب‌وکارها</a>
      </nav>
      <a className="btn small" href="#join">
        ثبت درخواست
      </a>
    </header>
  );
}
