// web/features/admin/LoginForm.tsx
"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { TextField } from "@/components/Field";
import { callApi } from "@/lib/api-client";
import { useSubmit } from "@/lib/use-submit";
import styles from "./Login.module.css";

export function LoginForm() {
  const router = useRouter();
  const { state, run } = useSubmit();

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const json = Object.fromEntries(new FormData(event.currentTarget));
    const result = await run(() => callApi("/admin/auth/login", { method: "POST", json }));
    if (!result?.ok) return;
    router.replace("/admin/applicants");
    router.refresh();
  };

  return (
    <form className={styles.form} method="post" onSubmit={submit} noValidate>
      <TextField label="نام کاربری" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} dir="ltr" maxLength={60} error={state.fields.username} />
      <TextField label="رمز" name="password" type="password" autoComplete="current-password" dir="ltr" maxLength={128} error={state.fields.password} />
      <p className={styles.error} role="alert">
        {state.message}
      </p>
      <button className="btn navy" disabled={state.pending}>
        {state.pending ? "در حال ورود…" : "ورود"}
      </button>
    </form>
  );
}
