// app/api/admin/auth/password/route.ts
import { readJson } from "@/server/http/body";
import { panelRoute } from "@/server/http/route";
import { changePasswordInput } from "@/server/modules/auth/auth.validation";
import { RATE_LIMITS } from "@/server/shared/rate-limiter";

export const POST = panelRoute({ allow: "signed-in" }, async ({ request, services, actor, token }) => {
  const input = changePasswordInput.parse(await readJson(request));
  await services.rateLimiter.hit(RATE_LIMITS.passwordChange, actor.id);
  await services.auth.changePassword(actor, token, input.currentPassword, input.newPassword);
  await services.rateLimiter.forgive(RATE_LIMITS.passwordChange, actor.id);
});
