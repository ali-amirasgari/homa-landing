// app/api/admin/auth/login/route.ts
import { NextResponse } from "next/server";
import { readJson } from "@/server/http/body";
import { publicRoute } from "@/server/http/route";
import { sessionCookie } from "@/server/http/session-cookie";
import { loginInput } from "@/server/modules/auth/auth.validation";
import { RATE_LIMITS } from "@/server/shared/rate-limiter";

export const POST = publicRoute(async ({ request, services, ip }) => {
  const { username, password } = loginInput.parse(await readJson(request));
  const address = ip ?? "unknown";
  const account = `${address}|${username}`;
  await services.rateLimiter.hit(RATE_LIMITS.loginByAddress, address);
  await services.rateLimiter.hit(RATE_LIMITS.loginByAccount, account);

  const token = await services.auth.login(username, password, ip);

  await services.rateLimiter.forgive(RATE_LIMITS.loginByAddress, address);
  await services.rateLimiter.forgive(RATE_LIMITS.loginByAccount, account);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookie(token));
  return response;
});
