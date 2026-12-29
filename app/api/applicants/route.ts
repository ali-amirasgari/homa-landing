// app/api/applicants/route.ts
import { NextResponse } from "next/server";
import { readUploadForm } from "@/server/http/body";
import { publicRoute } from "@/server/http/route";
import { applicantInput, MAX_RESUME_BYTES } from "@/server/modules/applicants/applicant.validation";
import { PayloadTooLargeError } from "@/server/shared/errors";
import { RATE_LIMITS } from "@/server/shared/rate-limiter";
import { isBot } from "@/server/shared/validation";

const TEXT_ALLOWANCE = 100 * 1024;
const tooLarge = () => new PayloadTooLargeError("حجم رزومه باید کمتر از ۵ مگابایت باشد.", "resume");

export const POST = publicRoute(async ({ request, services, ip }) => {
  await services.rateLimiter.hit(RATE_LIMITS.submission, ip ?? "unknown");
  const { fields, files } = await readUploadForm(request, MAX_RESUME_BYTES + TEXT_ALLOWANCE).catch((error: unknown) => {
    throw error instanceof PayloadTooLargeError ? tooLarge() : error;
  });
  if (!isBot(fields)) {
    if (files.resume && files.resume.size > MAX_RESUME_BYTES) throw tooLarge();
    const resume = files.resume ? Buffer.from(await files.resume.arrayBuffer()) : null;
    await services.applicants.apply(applicantInput.parse(fields), resume);
  }
  return NextResponse.json({ ok: true }, { status: 201 });
});
