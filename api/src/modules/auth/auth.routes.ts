// api/src/modules/auth/auth.routes.ts
import { Router } from "express";
import { z } from "zod";
import type { Env } from "../../config/env.js";
import { actorOf, currentUser, requireUser, sessionCookie, sessionToken } from "../../middleware/auth.js";
import { loginLimiters, passwordLimiter } from "../../middleware/rate-limit.js";
import { SESSION_LIFETIME_MS, type AuthService } from "./auth.service.js";
import { newPassword } from "./password.js";

const loginInput = z.object({
  username: z.string("نام کاربری را وارد کنید.").trim().toLowerCase().min(1, "نام کاربری را وارد کنید.").max(60),
  password: z.string("رمز را وارد کنید.").min(1, "رمز را وارد کنید.").max(128),
});
const changePasswordInput = z.object({ currentPassword: z.string("رمز فعلی را وارد کنید.").min(1, "رمز فعلی را وارد کنید.").max(128), newPassword });

export function authRoutes(service: AuthService, env: Env): Router {
  const router = Router();
  const cookie = sessionCookie(env);

  router.post("/login", ...loginLimiters(), async (req, res) => {
    const { username, password } = loginInput.parse(req.body);
    const token = await service.login(username, password, req.ip ?? null);
    res.cookie(cookie.name, token, { ...cookie.options, maxAge: SESSION_LIFETIME_MS }).json({ ok: true });
  });
  router.post("/logout", async (req, res) => {
    const token = sessionToken(req, cookie.name);
    if (token) await service.logout(token);
    res.clearCookie(cookie.name, cookie.options).json({ ok: true });
  });
  router.get("/me", requireUser({ allowPendingPassword: true }), (req, res) => {
    res.json(currentUser(req));
  });
  router.post("/password", requireUser({ allowPendingPassword: true }), passwordLimiter(), async (req, res) => {
    const input = changePasswordInput.parse(req.body);
    await service.changePassword(actorOf(req), sessionToken(req, cookie.name) ?? "", input.currentPassword, input.newPassword);
    res.json({ ok: true });
  });
  return router;
}
