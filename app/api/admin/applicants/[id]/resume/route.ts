// app/api/admin/applicants/[id]/resume/route.ts
import { Readable } from "node:stream";
import { panelRoute } from "@/server/http/route";
import { idParams } from "@/server/shared/validation";

/** Always a download, never opened inside the site: the file comes from a stranger. */
export const GET = panelRoute({ allow: "submissions:read" }, async ({ params, services, actor }) => {
  const resume = await services.applicants.openResume(actor, idParams.parse(params).id);
  const name = `${resume.name.replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "resume"}.pdf`;
  return new Response(Readable.toWeb(resume.content) as ReadableStream, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(resume.size),
      "Content-Disposition": `attachment; filename="resume.pdf"; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Content-Security-Policy": "sandbox; default-src 'none'",
      "X-Content-Type-Options": "nosniff",
    },
  });
});
