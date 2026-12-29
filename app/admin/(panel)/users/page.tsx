// app/admin/(panel)/users/page.tsx
import { CreateUserForm } from "@/features/admin/CreateUserForm";
import { UserTable } from "@/features/admin/UserTable";
import styles from "@/features/admin/Panel.module.css";
import { listUsers, requireUser } from "@/server/panel";

export const metadata = { title: "کاربران" };

export default async function UsersPage() {
  const [user, items] = await Promise.all([requireUser("users:manage"), listUsers()]);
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
