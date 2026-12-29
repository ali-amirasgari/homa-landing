// app/api/health/route.ts
import { sql } from "drizzle-orm";
import { getDatabase } from "@/server/db/client";
import { publicRoute } from "@/server/http/route";

export const GET = publicRoute(async () => {
  await getDatabase().db.execute(sql`select 1`);
});
