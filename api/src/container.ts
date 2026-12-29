// api/src/container.ts
import type { Env } from "./config/env.js";
import type { Database } from "./db/client.js";
import { ApplicantRepository } from "./modules/applicants/applicant.repository.js";
import { ApplicantService } from "./modules/applicants/applicant.service.js";
import { AuditService } from "./modules/audit/audit.service.js";
import { AuthService } from "./modules/auth/auth.service.js";
import { SessionRepository } from "./modules/auth/session.repository.js";
import { LocalFileStorage } from "./modules/files/file-storage.js";
import { PartnerRepository } from "./modules/partners/partner.repository.js";
import { PartnerService } from "./modules/partners/partner.service.js";
import { UserRepository } from "./modules/users/user.repository.js";
import { UserService } from "./modules/users/user.service.js";

export interface Services {
  audit: AuditService;
  auth: AuthService;
  users: UserService;
  applicants: ApplicantService;
  partners: PartnerService;
}

/** The one place where implementations are chosen and wired together. */
export function createServices(db: Database, env: Env): Services {
  const audit = new AuditService(db);
  const users = new UserRepository(db);
  const sessions = new SessionRepository(db);
  return {
    audit,
    auth: new AuthService(db, users, sessions, audit),
    users: new UserService(db, users, sessions, audit),
    applicants: new ApplicantService(db, new ApplicantRepository(db), new LocalFileStorage(env.UPLOAD_DIR), audit),
    partners: new PartnerService(db, new PartnerRepository(db), audit),
  };
}
