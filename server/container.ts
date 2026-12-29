// server/container.ts
import "server-only";
import { getEnv } from "./config/env";
import { getDatabase } from "./db/client";
import { ApplicantRepository } from "./modules/applicants/applicant.repository";
import { ApplicantService } from "./modules/applicants/applicant.service";
import { AuditService } from "./modules/audit/audit.service";
import { AuthService } from "./modules/auth/auth.service";
import { SessionRepository } from "./modules/auth/session.repository";
import { LocalFileStorage } from "./modules/files/file-storage";
import { PartnerRepository } from "./modules/partners/partner.repository";
import { PartnerService } from "./modules/partners/partner.service";
import { UserRepository } from "./modules/users/user.repository";
import { UserService } from "./modules/users/user.service";
import { RateLimiter } from "./shared/rate-limiter";

export interface Services {
  audit: AuditService;
  auth: AuthService;
  users: UserService;
  applicants: ApplicantService;
  partners: PartnerService;
  rateLimiter: RateLimiter;
}

/** The one place where implementations are chosen and wired together. */
function createServices(): Services {
  const { db } = getDatabase();
  const audit = new AuditService(db);
  const users = new UserRepository(db);
  const sessions = new SessionRepository(db);
  return {
    audit,
    auth: new AuthService(db, users, sessions, audit),
    users: new UserService(db, users, sessions, audit),
    applicants: new ApplicantService(db, new ApplicantRepository(db), new LocalFileStorage(getEnv().UPLOAD_DIR), audit),
    partners: new PartnerService(db, new PartnerRepository(db), audit),
    rateLimiter: new RateLimiter(db),
  };
}

let services: Services | null = null;
export const getServices = (): Services => (services ??= createServices());
