// app/api/admin/auth/logout/route.ts
import { NextResponse } from "next/server";
import { publicRoute } from "@/server/http/route";
import { expiredSessionCookie, readSessionToken } from "@/server/http/session-cookie";

export const POST = publicRoute(async ({ request, services }) => {
  const token = readSessionToken(request.cookies);
  if (token) await services.auth.logout(token);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(expiredSessionCookie());
  return response;
});
