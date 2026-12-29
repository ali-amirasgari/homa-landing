// app/api/admin/partners/[id]/route.ts
import { readJson } from "@/server/http/body";
import { panelRoute } from "@/server/http/route";
import { idParams, reviewInput } from "@/server/shared/validation";

export const PATCH = panelRoute({ allow: "submissions:review" }, async ({ request, params, services, actor }) => {
  await services.partners.review(actor, idParams.parse(params).id, reviewInput.parse(await readJson(request)));
});

export const DELETE = panelRoute({ allow: "submissions:delete" }, async ({ params, services, actor }) => {
  await services.partners.remove(actor, idParams.parse(params).id);
});
