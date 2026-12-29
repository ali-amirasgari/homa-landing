// web/lib/api-server.ts: reads for the panel, made by the server on behalf of the signed-in user
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { can, type Permission } from "./permissions";
import type { CurrentUser } from "./types";

const API_URL = process.env.API_URL ?? "http://localhost:4000";
const SESSION_COOKIES = ["__Host-homa_session", "homa_session"];

async function read(path: string): Promise<Response> {
  const jar = await cookies();
  const cookie = SESSION_COOKIES.flatMap((name) => jar.get(name) ?? []).map(({ name, value }) => `${name}=${value}`).join("; ");
  return fetch(`${API_URL}/api/admin${path}`, { headers: { cookie }, cache: "no-store", signal: AbortSignal.timeout(10_000) });
}

export async function readPanel<T>(path: string): Promise<T> {
  const response = await read(path);
  if (response.status === 401) redirect("/admin/login");
  if (!response.ok) throw new Error(`API answered ${response.status} for ${path}`);
  return (await response.json()) as T;
}

/** Null when nobody is signed in. Asked once per request, however many components need it. */
export const findUser = cache(async (): Promise<CurrentUser | null> => {
  const response = await read("/auth/me");
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`API answered ${response.status} for the current user`);
  return (await response.json()) as CurrentUser;
});

/** Guards a panel page. The API checks the same rules again on every call. */
export async function requireUser(permission?: Permission): Promise<CurrentUser> {
  const user = await findUser();
  if (!user) redirect("/admin/login");
  if (permission && user.mustChangePassword) redirect("/admin/account");
  if (permission && !can(user.role, permission)) redirect("/admin/applicants");
  return user;
}
