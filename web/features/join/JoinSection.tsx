// web/features/join/JoinSection.tsx
"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { ApplicantForm } from "./ApplicantForm";
import styles from "./Join.module.css";
import { PartnerForm } from "./PartnerForm";

const TABS = {
  student: { label: "دانشجویان", note: "اگر سابقه‌ی کاری ندارید، به‌جای رزومه انگیزه‌نامه بفرستید. اطلاعات شما را فقط تیم برگزاری می‌بیند." },
  partner: { label: "کسب‌وکارها و سرمایه‌گذاران", note: "مشخصات مجموعه‌ی خود را بنویسید تا تیم هما برای گفت‌وگو با شما تماس بگیرد." },
} as const;
type Tab = keyof typeof TABS;
const TAB_NAMES: readonly Tab[] = ["student", "partner"];
const HASHES: Readonly<Record<string, Tab>> = { "#join": "student", "#join-partner": "partner" };

export function JoinSection() {
  const [tab, setTab] = useState<Tab>("student");

  // Links elsewhere on the page choose the form: #join or #join-partner.
  useEffect(() => {
    const choose = (hash: string): void => {
      const target = HASHES[hash];
      if (target) setTab(target);
    };
    const onClick = (event: MouseEvent): void => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (link) choose(link.hash); // a second click on the same link fires no hashchange
    };
    const onHashChange = (): void => choose(location.hash);
    onHashChange();
    addEventListener("hashchange", onHashChange);
    document.addEventListener("click", onClick);
    return () => {
      removeEventListener("hashchange", onHashChange);
      document.removeEventListener("click", onClick);
    };
  }, []);

  const moveWithArrows = (event: KeyboardEvent): void => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const next: Tab = tab === "student" ? "partner" : "student";
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <section id="join" className={styles.join}>
      <span id="join-partner" className={styles.anchor} />
      <div className={styles.side}>
        <h2>ثبت درخواست</h2>
        <p>{TABS[tab].note}</p>
      </div>
      <div>
        <div className={styles.tabs} role="tablist" aria-label="نوع درخواست" onKeyDown={moveWithArrows}>
          {TAB_NAMES.map((name) => (
            <button key={name} id={`tab-${name}`} type="button" role="tab" aria-selected={tab === name} aria-controls={`panel-${name}`} tabIndex={tab === name ? 0 : -1} onClick={() => setTab(name)}>
              {TABS[name].label}
            </button>
          ))}
        </div>
        {/* both stay mounted, so nothing typed is lost when switching */}
        <div id="panel-student" role="tabpanel" aria-labelledby="tab-student" hidden={tab !== "student"}>
          <ApplicantForm />
        </div>
        <div id="panel-partner" role="tabpanel" aria-labelledby="tab-partner" hidden={tab !== "partner"}>
          <PartnerForm />
        </div>
      </div>
    </section>
  );
}
