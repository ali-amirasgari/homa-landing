// app/admin/(panel)/layout.tsx
import type { ReactNode } from "react";
import { PanelHeader } from "@/features/admin/PanelHeader";
import styles from "@/features/admin/Panel.module.css";
import { requireUser } from "@/server/panel";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return (
    <>
      <PanelHeader user={user} />
      <main className={styles.main}>{children}</main>
    </>
  );
}
