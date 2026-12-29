// server/http/session-cookie.ts
import { getEnv } from "../config/env";
import { SESSION_LIFETIME_MS } from "../modules/auth/auth.service";

interface CookieReader {
  get(name: string): { value: string } | undefined;
}

/** The __Host- prefix makes browsers refuse the cookie unless it is Secure and set by this exact host. */
const cookieName = (): string => (getEnv().secureCookies ? "__Host-homa_session" : "homa_session");

export function readSessionToken(cookies: CookieReader): string | null {
  const token = cookies.get(cookieName())?.value;
  return token && token.length <= 100 ? token : null;
}

const describe = (value: string, maxAge: number) =>
  ({ name: cookieName(), value, maxAge, httpOnly: true, sameSite: "strict", secure: getEnv().secureCookies, path: "/" }) as const;

export const sessionCookie = (token: string) => describe(token, SESSION_LIFETIME_MS / 1000);
export const expiredSessionCookie = () => describe("", 0);
