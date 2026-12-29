// web/features/join/PartnerForm.tsx
"use client";

import { useState, type FormEvent } from "react";
import { SelectField, TextArea, TextField } from "@/components/Field";
import { callApi } from "@/lib/api-client";
import { PARTNER_KINDS } from "@/lib/types";
import { useSubmit } from "@/lib/use-submit";
import { findMissing, focusFirstError, SUMMARY } from "./form-tools";
import { Done, Honeypot, SubmitRow } from "./FormParts";
import styles from "./Join.module.css";

export function PartnerForm() {
  const [isDone, setIsDone] = useState(false);
  const { state, run, fail } = useSubmit();

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const errors = findMissing(data, ["company", "contactName", "phone", "email"]);
    if (Object.keys(errors).length) {
      fail(SUMMARY, errors);
      return focusFirstError(form);
    }
    const result = await run(() => callApi("/partners", { method: "POST", json: Object.fromEntries(data) }));
    if (result?.ok) setIsDone(true);
    else if (result) focusFirstError(form);
  };

  if (isDone) return <Done>تیم هما برای گفت‌وگو درباره‌ی همکاری با شما تماس می‌گیرد.</Done>;

  const { fields } = state;
  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Honeypot />
      <TextField label="نام مجموعه" name="company" autoComplete="organization" maxLength={150} required error={fields.company} />
      <TextField label="نام و سمت رابط" name="contactName" autoComplete="name" maxLength={100} required error={fields.contactName} />
      <TextField label="شماره‌ی تماس" name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" maxLength={20} required error={fields.phone} />
      <TextField label="ایمیل" name="email" type="email" autoComplete="email" dir="ltr" maxLength={200} required error={fields.email} />
      <SelectField label="نوع همکاری" name="kind" options={PARTNER_KINDS} wide error={fields.kind} />
      <TextArea label="توضیحات (اختیاری)" name="message" maxLength={3000} wide error={fields.message} />
      <SubmitRow state={state} />
    </form>
  );
}
