// api/src/modules/users/user.routes.ts
import { Router } from "express";
import { actorOf, requirePermission } from "../../middleware/auth.js";
import { idParams } from "../../shared/validation.js";
import type { UserService } from "./user.service.js";
import { createUserInput, resetPasswordInput, updateUserInput } from "./user.validation.js";

export function userRoutes(service: UserService): Router {
  const router = Router();
  router.use(requirePermission("users:manage"));

  router.get("/", async (_req, res) => {
    res.json({ items: await service.list() });
  });
  router.post("/", async (req, res) => {
    res.status(201).json(await service.create(actorOf(req), createUserInput.parse(req.body)));
  });
  router.patch("/:id", async (req, res) => {
    await service.update(actorOf(req), idParams.parse(req.params).id, updateUserInput.parse(req.body));
    res.json({ ok: true });
  });
  router.post("/:id/password", async (req, res) => {
    await service.resetPassword(actorOf(req), idParams.parse(req.params).id, resetPasswordInput.parse(req.body).password);
    res.json({ ok: true });
  });
  router.delete("/:id", async (req, res) => {
    await service.remove(actorOf(req), idParams.parse(req.params).id);
    res.json({ ok: true });
  });
  return router;
}
