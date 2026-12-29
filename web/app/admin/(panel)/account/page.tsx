// web/app/admin/(panel)/account/page.tsx
import { PasswordForm } from "@/features/admin/PasswordForm";
import styles from "@/features/admin/Panel.module.css";
import { requireUser } from "@/lib/api-server";
import { ROLES } from "@/lib/types";

export const metadata = { title: "حساب من" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <div className={styles.titleRow}>
        <h1>حساب من</h1>
        <p>
          {user.displayName}، {ROLES[user.role]}
        </p>
      </div>
      {user.mustChangePassword && <p className={styles.notice}>برای ادامه، رمزی را که به شما داده‌اند با رمز خودتان عوض کنید.</p>}
      <PasswordForm />
    </>
  );
}
