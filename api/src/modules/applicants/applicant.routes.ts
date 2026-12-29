// api/src/modules/applicants/applicant.routes.ts
import { pipeline } from "node:stream/promises";
import { Router } from "express";
import multer from "multer";
import { actorOf, requirePermission } from "../../middleware/auth.js";
import { submissionLimiter } from "../../middleware/rate-limit.js";
import { idParams, isBot, listQuery, reviewInput } from "../../shared/validation.js";
import type { ApplicantService } from "./applicant.service.js";
import { applicantInput, MAX_RESUME_BYTES } from "./applicant.validation.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_RESUME_BYTES, files: 1, fields: 12, fieldSize: 20_000, parts: 14 } });

export function publicApplicantRoutes(service: ApplicantService): Router {
  const router = Router();
  router.post("/", submissionLimiter(), upload.single("resume"), async (req, res) => {
    if (!isBot(req.body)) await service.apply(applicantInput.parse(req.body), req.file?.buffer ?? null);
    res.status(201).json({ ok: true });
  });
  return router;
}

export function adminApplicantRoutes(service: ApplicantService): Router {
  const router = Router();
  router.get("/", requirePermission("submissions:read"), async (req, res) => {
    res.json(await service.list(listQuery.parse(req.query)));
  });
  router.patch("/:id", requirePermission("submissions:review"), async (req, res) => {
    await service.review(actorOf(req), idParams.parse(req.params).id, reviewInput.parse(req.body));
    res.json({ ok: true });
  });
  router.delete("/:id", requirePermission("submissions:delete"), async (req, res) => {
    await service.remove(actorOf(req), idParams.parse(req.params).id);
    res.json({ ok: true });
  });
  router.get("/:id/resume", requirePermission("submissions:read"), async (req, res) => {
    const resume = await service.openResume(actorOf(req), idParams.parse(req.params).id);
    // always a download, never opened inside the site: the file comes from a stranger
    res.attachment(`${resume.name.replace(/[^\p{L}\p{N} _-]/gu, "") || "resume"}.pdf`);
    res.set({ "Content-Type": "application/pdf", "Content-Length": String(resume.size), "Content-Security-Policy": "sandbox; default-src 'none'" });
    await pipeline(resume.content, res);
  });
  return router;
}
