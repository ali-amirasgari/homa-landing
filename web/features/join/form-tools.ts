// web/features/join/form-tools.ts: quick answers before anything is sent. The API validates everything again.
export type FieldErrors = Record<string, string>;

export const MAX_RESUME_BYTES = 5 * 1024 * 1024;
export const MIN_MOTIVATION_LENGTH = 80;

export const textOf = (data: FormData, name: string): string => {
  const value = data.get(name);
  return typeof value === "string" ? value.trim() : "";
};

export const findMissing = (data: FormData, names: readonly string[]): FieldErrors =>
  Object.fromEntries(names.filter((name) => !textOf(data, name)).map((name) => [name, "این بخش را کامل کنید."]));

export const SUMMARY = "بخش‌های مشخص‌شده را اصلاح کنید و دوباره بفرستید.";

/** Moves to the first field that needs attention, once React has marked it. */
export const focusFirstError = (form: HTMLFormElement): void => {
  requestAnimationFrame(() => form.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
};
