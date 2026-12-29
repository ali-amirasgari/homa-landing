// web/lib/format.ts
const number = new Intl.NumberFormat("fa-IR", { useGrouping: false });
const dateTime = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran" });

export const formatNumber = (value: number): string => number.format(value);
export const formatDate = (iso: string): string => dateTime.format(new Date(iso));
export const toPersianDigits = (text: string): string => text.replace(/\d/g, (digit) => formatNumber(Number(digit)));
