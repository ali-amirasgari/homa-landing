// api/src/modules/applicants/applicant.validation.ts
import { z } from "zod";
import { SKILLS } from "../../db/schema.js";
import { email, line, mobile, optionalText, optionalUrl } from "../../shared/validation.js";

export const MIN_MOTIVATION_LENGTH = 80;
export const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export const applicantInput = z.object({
  fullName: line(100),
  phone: mobile,
  email,
  education: line(160),
  skill: z.enum(SKILLS, "یکی از گزینه‌ها را انتخاب کنید."),
  motivation: optionalText(4000),
  portfolioUrl: optionalUrl,
});
export type ApplicantInput = z.infer<typeof applicantInput>;

/** The browser's file type can be forged; the first bytes are what counts. */
export const isPdf = (content: Buffer): boolean => content.subarray(0, 5).toString("latin1") === "%PDF-";
