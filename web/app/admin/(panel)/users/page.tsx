// web/app/admin/(panel)/users/page.tsx
import { CreateUserForm } from "@/features/admin/CreateUserForm";
import { UserTable } from "@/features/admin/UserTable";
import styles from "@/features/admin/Panel.module.css";
import { readPanel, requireUser } from "@/lib/api-server";
import type { PanelUser } from "@/lib/types";

export const metadata = { title: "کاربران" };

export default async function UsersPage() {
  const user = await requireUser("users:manage");
  const { items } = await readPanel<{ items: PanelUser[] }>("/users");
  return (
    <>
      <div className={styles.titleRow}>
        <h1>کاربران پنل</h1>
        <p>مدیر به همه‌چیز دسترسی دارد. بررسی‌کننده وضعیت و یادداشت را تغییر می‌دهد. بیننده فقط می‌بیند.</p>
      </div>
      <UserTable items={items} currentUserId={user.id} />
      <CreateUserForm />
    </>
  );
}
