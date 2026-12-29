// app/api/partners/route.ts
import { NextResponse } from "next/server";
import { readJson } from "@/server/http/body";
import { publicRoute } from "@/server/http/route";
import { partnerInput } from "@/server/modules/partners/partner.validation";
import { RATE_LIMITS } from "@/server/shared/rate-limiter";
import { isBot } from "@/server/shared/validation";

export const POST = publicRoute(async ({ request, services, ip }) => {
  await services.rateLimiter.hit(RATE_LIMITS.submission, ip ?? "unknown");
  const body = await readJson(request);
  if (!isBot(body)) await services.partners.request(partnerInput.parse(body));
  return NextResponse.json({ ok: true }, { status: 201 });
});
