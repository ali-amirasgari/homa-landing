// web/features/admin/CreateUserForm.tsx
"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SelectField, TextField } from "@/components/Field";
import { callApi } from "@/lib/api-client";
import { ROLES } from "@/lib/types";
import { useSubmit } from "@/lib/use-submit";
import styles from "./Panel.module.css";
import { generatePassword } from "./password";

export function CreateUserForm() {
  const router = useRouter();
  const { state, run } = useSubmit();
  const [password, setPassword] = useState("");
  const [created, setCreated] = useState<{ username: string; password: string } | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const form = event.currentTarget;
    const json = Object.fromEntries(new FormData(form));
    setCreated(null);
    const result = await run(() => callApi<{ username: string }>("/admin/users", { method: "POST", json }));
    if (!result?.ok) return;
    setCreated({ username: result.data.username, password });
    setPassword("");
    form.reset();
    router.refresh();
  };

  return (
    <form className={styles.formCard} onSubmit={submit} noValidate autoComplete="off">
      <h2>ساخت کاربر تازه</h2>
      <TextField label="نام نمایشی" name="displayName" maxLength={60} error={state.fields.displayName} />
      <TextField label="نام کاربری" name="username" dir="ltr" autoCapitalize="none" spellCheck={false} maxLength={32} error={state.fields.username} />
      <SelectField label="نقش" name="role" options={ROLES} defaultValue="editor" error={state.fields.role} />
      <TextField label="رمز نخست" name="password" dir="ltr" spellCheck={false} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} error={state.fields.password} hint="کاربر در اولین ورود باید آن را عوض کند." />
      <div className={`${styles.full} ${styles.compact}`}>
        <button className="btn navy small" disabled={state.pending}>
          ساخت کاربر
        </button>
        <button type="button" className={styles.textButton} onClick={() => setPassword(generatePassword())}>
          ساخت رمز تصادفی
        </button>
      </div>
      <p className={`${styles.full} ${styles.error}`} role="alert">
        {state.message}
      </p>
      {created && (
        <p className={`${styles.full} ${styles.success}`} role="status">
          کاربر <bdi>{created.username}</bdi> ساخته شد. رمز نخست <bdi>{created.password}</bdi> است و دیگر نمایش داده نمی‌شود؛ آن را از راهی امن به او برسانید.
        </p>
      )}
    </form>
  );
}
