// api/src/shared/database.ts
const codeOf = (error: unknown): unknown => (typeof error === "object" && error !== null && "code" in error ? error.code : undefined);

/** Drizzle wraps the driver's error, so the cause is checked too. */
export const isUniqueViolation = (error: unknown): boolean =>
  codeOf(error) === "23505" || (error instanceof Error && codeOf(error.cause) === "23505");

/** Escapes LIKE wildcards: a search for "50%" means exactly that. */
export const contains = (text: string): string => `%${text.replace(/[\\%_]/g, "\\$&")}%`;

export const PAGE_SIZE = 20;

export interface Page<T> {
  items: T[];
  page: number;
  pages: number;
  total: number;
}
export const toPage = <T>(items: T[], page: number, total: number): Page<T> => ({
  items,
  page,
  pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  total,
});
