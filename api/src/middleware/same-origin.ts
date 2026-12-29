// api/src/middleware/same-origin.ts
import type { RequestHandler } from "express";
import { ForbiddenError } from "../shared/errors.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/** CSRF guard on top of SameSite cookies: browsers send Origin with every write. */
export const sameOrigin =
  (allowed: readonly string[]): RequestHandler =>
  (req, _res, next) => {
    const origin = req.get("origin");
    if (!SAFE_METHODS.has(req.method) && (!origin || !allowed.includes(origin))) throw new ForbiddenError("این درخواست از سایت هما نیامده است.");
    next();
  };
