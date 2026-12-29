// web/app/admin/login/page.tsx
import { redirect } from "next/navigation";
import { Brand } from "@/components/Brand";
import { LoginForm } from "@/features/admin/LoginForm";
import styles from "@/features/admin/Login.module.css";
import { findUser } from "@/lib/api-server";

export const metadata = { title: "ورود" };

export default async function LoginPage() {
  if (await findUser()) redirect("/admin/applicants");
  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <Brand />
        <h1>ورود به پنل</h1>
        <LoginForm />
      </div>
    </main>
  );
}
