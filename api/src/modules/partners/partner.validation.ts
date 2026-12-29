// api/src/modules/partners/partner.validation.ts
import { z } from "zod";
import { PARTNER_KINDS } from "../../db/schema.js";
import { email, line, optionalText, phone } from "../../shared/validation.js";

export const partnerInput = z.object({
  company: line(150),
  contactName: line(100),
  phone,
  email,
  kind: z.enum(PARTNER_KINDS, "یکی از گزینه‌ها را انتخاب کنید."),
  message: optionalText(3000),
});
export type PartnerInput = z.infer<typeof partnerInput>;
