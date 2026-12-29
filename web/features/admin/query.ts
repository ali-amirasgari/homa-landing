// web/features/admin/query.ts: filters live in the address, so a filtered list can be bookmarked and the back button works
export type PageQuery = Partial<Record<string, string | string[]>>;

const first = (value: string | string[] | undefined): string => (Array.isArray(value) ? value[0] : value) ?? "";

export const readText = (query: PageQuery, name: string): string => first(query[name]).slice(0, 100);
export const readPageNumber = (query: PageQuery): number => {
  const page = Number(first(query.page));
  return Number.isInteger(page) && page >= 1 && page <= 10_000 ? page : 1;
};

const STATUS_NAMES = ["new", "reviewing", "accepted", "rejected"];
const cleanQuery = (query: PageQuery): { q: string; status: string } => {
  const status = readText(query, "status");
  return { q: readText(query, "q"), status: STATUS_NAMES.includes(status) ? status : "" };
};

/** Drops empty and unknown values. */
export function toApiQuery(query: PageQuery, page = readPageNumber(query)): string {
  const { q, status } = cleanQuery(query);
  return new URLSearchParams({ ...(q && { q }), ...(status && { status }), page: String(page) }).toString();
}
