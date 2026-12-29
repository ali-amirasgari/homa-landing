// api/src/middleware/auth.ts
import type { CookieOptions, Request, RequestHandler } from "express";
import type { Env } from "../config/env.js";
import type { Actor } from "../modules/audit/audit.service.js";
import type { AuthService } from "../modules/auth/auth.service.js";
import { can, type Permission } from "../modules/auth/permissions.js";
import type { SessionUser } from "../modules/auth/session.repository.js";
import { ForbiddenError, UnauthorizedError } from "../shared/errors.js";

declare module "express-serve-static-core" {
  interface Request {
    user?: SessionUser;
  }
}

/** The __Host- prefix makes browsers refuse the cookie unless it is Secure and set by this exact host. */
export const sessionCookie = (env: Env): { name: string; options: CookieOptions } => ({
  name: env.secureCookies ? "__Host-homa_session" : "homa_session",
  options: { httpOnly: true, sameSite: "strict", secure: env.secureCookies, path: "/" },
});

export function sessionToken(req: Request, cookieName: string): string | null {
  const cookies: unknown = req.cookies;
  const value: unknown = typeof cookies === "object" && cookies !== null ? Reflect.get(cookies, cookieName) : null;
  return typeof value === "string" && value.length <= 100 ? value : null;
}

/** Attaches the signed-in user, if any. Whether one is needed is decided by the guards below. */
export const loadUser =
  (auth: AuthService, env: Env): RequestHandler =>
  async (req, _res, next) => {
    const token = sessionToken(req, sessionCookie(env).name);
    if (token) req.user = (await auth.authenticate(token)) ?? undefined;
    next();
  };

export const requireUser =
  ({ allowPendingPassword = false } = {}): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw new UnauthorizedError();
    if (req.user.mustChangePassword && !allowPendingPassword) throw new ForbiddenError("پیش از ادامه، رمز خود را تغییر دهید.");
    next();
  };

export const requirePermission =
  (permission: Permission): RequestHandler =>
  (req, _res, next) => {
    if (!can(currentUser(req).role, permission)) throw new ForbiddenError();
    next();
  };

export function currentUser(req: Request): SessionUser {
  if (!req.user) throw new UnauthorizedError();
  return req.user;
}
export function actorOf(req: Request): Actor & { id: string } {
  const user = currentUser(req);
  return { id: user.id, name: user.displayName, ip: req.ip ?? null };
}
