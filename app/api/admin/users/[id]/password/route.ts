// app/api/admin/users/[id]/password/route.ts
import { readJson } from "@/server/http/body";
import { panelRoute } from "@/server/http/route";
import { resetPasswordInput } from "@/server/modules/users/user.validation";
import { idParams } from "@/server/shared/validation";

export const POST = panelRoute({ allow: "users:manage" }, async ({ request, params, services, actor }) => {
  await services.users.resetPassword(actor, idParams.parse(params).id, resetPasswordInput.parse(await readJson(request)).password);
});
