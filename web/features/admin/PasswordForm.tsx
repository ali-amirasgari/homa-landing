// web/features/admin/PasswordForm.tsx
"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TextField } from "@/components/Field";
import { callApi } from "@/lib/api-client";
import { useSubmit } from "@/lib/use-submit";
import styles from "./Panel.module.css";

export function PasswordForm() {
  const router = useRouter();
  const { state, run, fail } = useSubmit();
  const [isChanged, setIsChanged] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const form = event.currentTarget;
    const { repeat, ...json } = Object.fromEntries(new FormData(form));
    setIsChanged(false);
    if (json.newPassword !== repeat) return fail("رمز تازه و تکرار آن یکی نیستند.", { repeat: "همان رمز تازه را دوباره بنویسید." });
    const result = await run(() => callApi("/admin/auth/password", { method: "POST", json }));
    if (!result?.ok) return;
    form.reset();
    setIsChanged(true);
    router.refresh();
  };

  return (
    <form className={`${styles.formCard} ${styles.narrow}`} onSubmit={submit} noValidate>
      <h2>تغییر رمز</h2>
      <TextField label="رمز فعلی" name="currentPassword" type="password" autoComplete="current-password" dir="ltr" maxLength={128} error={state.fields.currentPassword} />
      <TextField label="رمز تازه" name="newPassword" type="password" autoComplete="new-password" dir="ltr" maxLength={128} error={state.fields.newPassword} hint="دست‌کم ۱۲ نویسه. یک جمله‌ی کوتاه هم رمز خوبی است." />
      <TextField label="تکرار رمز تازه" name="repeat" type="password" autoComplete="new-password" dir="ltr" maxLength={128} error={state.fields.repeat} />
      <p className={styles.error} role="alert">
        {state.message}
      </p>
      {isChanged && (
        <p className={styles.success} role="status">
          رمز عوض شد. دستگاه‌های دیگر از حساب شما خارج شدند.
        </p>
      )}
      <button className="btn navy" disabled={state.pending}>
        تغییر رمز
      </button>
    </form>
  );
}
