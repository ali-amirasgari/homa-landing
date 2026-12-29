// app/api/admin/users/route.ts
import { NextResponse } from "next/server";
import { readJson } from "@/server/http/body";
import { panelRoute } from "@/server/http/route";
import { createUserInput } from "@/server/modules/users/user.validation";

export const POST = panelRoute({ allow: "users:manage" }, async ({ request, services, actor }) => {
  const user = await services.users.create(actor, createUserInput.parse(await readJson(request)));
  return NextResponse.json(user, { status: 201 });
});
