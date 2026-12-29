// app/api/admin/users/[id]/route.ts
import { readJson } from "@/server/http/body";
import { panelRoute } from "@/server/http/route";
import { updateUserInput } from "@/server/modules/users/user.validation";
import { idParams } from "@/server/shared/validation";

export const PATCH = panelRoute({ allow: "users:manage" }, async ({ request, params, services, actor }) => {
  await services.users.update(actor, idParams.parse(params).id, updateUserInput.parse(await readJson(request)));
});

export const DELETE = panelRoute({ allow: "users:manage" }, async ({ params, services, actor }) => {
  await services.users.remove(actor, idParams.parse(params).id);
});
