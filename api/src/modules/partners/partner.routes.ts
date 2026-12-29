// api/src/modules/partners/partner.routes.ts
import { Router } from "express";
import { actorOf, requirePermission } from "../../middleware/auth.js";
import { submissionLimiter } from "../../middleware/rate-limit.js";
import { idParams, isBot, listQuery, reviewInput } from "../../shared/validation.js";
import type { PartnerService } from "./partner.service.js";
import { partnerInput } from "./partner.validation.js";

export function publicPartnerRoutes(service: PartnerService): Router {
  const router = Router();
  router.post("/", submissionLimiter(), async (req, res) => {
    if (!isBot(req.body)) await service.request(partnerInput.parse(req.body));
    res.status(201).json({ ok: true });
  });
  return router;
}

export function adminPartnerRoutes(service: PartnerService): Router {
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
  return router;
}
