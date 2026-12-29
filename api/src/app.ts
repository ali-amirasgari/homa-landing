// api/src/app.ts
import cookieParser from "cookie-parser";
import { sql } from "drizzle-orm";
import express, { Router, type Express } from "express";
import helmet from "helmet";
import type { Env } from "./config/env.js";
import { createServices } from "./container.js";
import type { Database } from "./db/client.js";
import { loadUser, requirePermission, requireUser } from "./middleware/auth.js";
import { errorHandler } from "./middleware/error-handler.js";
import { sameOrigin } from "./middleware/same-origin.js";
import { adminApplicantRoutes, publicApplicantRoutes } from "./modules/applicants/applicant.routes.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { adminPartnerRoutes, publicPartnerRoutes } from "./modules/partners/partner.routes.js";
import { userRoutes } from "./modules/users/user.routes.js";
import { NotFoundError } from "./shared/errors.js";
import { listQuery } from "./shared/validation.js";

export function createApp(db: Database, env: Env): Express {
  const services = createServices(db, env);
  const app = express();
  app.set("trust proxy", env.TRUST_PROXY_HOPS);
  app.use(helmet({ contentSecurityPolicy: { useDefaults: false, directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } } }));
  app.use(sameOrigin(env.WEB_ORIGIN));

  app.get("/api/health", async (_req, res) => {
    await db.execute(sql`select 1`);
    res.json({ ok: true });
  });

  app.use(express.json({ limit: "50kb" }));
  app.use("/api/applicants", publicApplicantRoutes(services.applicants));
  app.use("/api/partners", publicPartnerRoutes(services.partners));

  const admin = Router();
  admin.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  admin.use(cookieParser(), loadUser(services.auth, env));
  admin.use("/auth", authRoutes(services.auth, env));
  admin.use(requireUser()); // everything below needs a signed-in user with a password of their own
  admin.get("/summary", requirePermission("submissions:read"), async (_req, res) => {
    const [applicants, partners] = await Promise.all([services.applicants.summary(), services.partners.summary()]);
    res.json({ applicants, partners });
  });
  admin.use("/applicants", adminApplicantRoutes(services.applicants));
  admin.use("/partners", adminPartnerRoutes(services.partners));
  admin.use("/users", userRoutes(services.users));
  admin.get("/audit", requirePermission("audit:read"), async (req, res) => {
    res.json(await services.audit.list(listQuery.parse(req.query).page));
  });
  app.use("/api/admin", admin);

  app.use(() => {
    throw new NotFoundError("این نشانی پیدا نشد.");
  });
  app.use(errorHandler);
  return app;
}
