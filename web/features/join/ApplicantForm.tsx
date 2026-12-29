// web/features/join/ApplicantForm.tsx
"use client";

import { useState, type FormEvent } from "react";
import { SelectField, TextArea, TextField } from "@/components/Field";
import { callApi } from "@/lib/api-client";
import { SKILLS } from "@/lib/types";
import { useSubmit } from "@/lib/use-submit";
import { findMissing, focusFirstError, MIN_MOTIVATION_LENGTH, SUMMARY, textOf, type FieldErrors } from "./form-tools";
import { Done, Honeypot, SubmitRow } from "./FormParts";
import styles from "./Join.module.css";
import { ResumePicker, resumeProblem } from "./ResumePicker";

const PROOFS = { resume: "رزومه", letter: "انگیزه‌نامه", both: "هر دو" } as const;
type Proof = keyof typeof PROOFS;
const PROOF_NAMES: readonly Proof[] = ["resume", "letter", "both"];

export function ApplicantForm() {
  const [proof, setProof] = useState<Proof>("resume");
  const [resume, setResume] = useState<File | null>(null);
  const [isDone, setIsDone] = useState(false);
  const { state, run, fail } = useSubmit();
  const needsResume = proof !== "letter";
  const needsLetter = proof !== "resume";

  const validate = (data: FormData): FieldErrors => {
    const errors = findMissing(data, ["fullName", "phone", "email", "education"]);
    if (needsResume) {
      const problem = resumeProblem(resume);
      if (problem) errors.resume = problem;
    }
    if (needsLetter && textOf(data, "motivation").length < MIN_MOTIVATION_LENGTH) errors.motivation = "کمی کامل‌تر بنویسید. دو یا سه جمله کافی است.";
    return errors;
  };

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const errors = validate(data);
    if (Object.keys(errors).length) {
      fail(SUMMARY, errors);
      return focusFirstError(form);
    }
    if (needsResume && resume) data.set("resume", resume);
    const result = await run(() => callApi("/applicants", { method: "POST", form: data }));
    if (result?.ok) setIsDone(true);
    else if (result) focusFirstError(form);
  };

  if (isDone) return <Done>تیم هما آن را بررسی می‌کند و نتیجه را به شماره‌ای که نوشته‌اید خبر می‌دهد.</Done>;

  const { fields } = state;
  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Honeypot />
      <TextField label="نام و نام خانوادگی" name="fullName" autoComplete="name" maxLength={100} required error={fields.fullName} />
      <TextField label="شماره‌ی موبایل" name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" maxLength={20} required error={fields.phone} />
      <TextField label="ایمیل" name="email" type="email" autoComplete="email" dir="ltr" maxLength={200} required error={fields.email} />
      <TextField label="دانشگاه و رشته" name="education" maxLength={160} required error={fields.education} />
      <SelectField label="زمینه‌ی اصلی مهارت" name="skill" options={SKILLS} wide error={fields.skill} />
      <fieldset className={styles.wide}>
        <legend className={styles.legend}>مدرک معرفی</legend>
        <div className={styles.choices}>
          {PROOF_NAMES.map((name) => (
            <label key={name}>
              <input type="radio" value={name} checked={proof === name} onChange={() => setProof(name)} />
              <span>{PROOFS[name]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {needsResume && <ResumePicker file={resume} onPick={setResume} error={fields.resume} />}
      {needsLetter && (
        <TextArea label="انگیزه‌نامه" name="motivation" maxLength={4000} wide error={fields.motivation} hint="بنویسید چرا می‌خواهید در هما باشید و تا امروز چه چیزی ساخته‌اید، حتی اگر کوچک باشد." />
      )}
      <TextField label="نشانی نمونه‌کار (اختیاری)" name="portfolioUrl" type="url" inputMode="url" dir="ltr" placeholder="https://" maxLength={300} wide error={fields.portfolioUrl} />
      <SubmitRow state={state} />
    </form>
  );
}
