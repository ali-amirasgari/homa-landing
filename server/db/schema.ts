// server/db/schema.ts
import { bigserial, boolean, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const SUBMISSION_STATUSES = ["new", "reviewing", "accepted", "rejected"] as const;
export const SKILLS = ["code", "ai", "design", "product", "business", "other"] as const;
export const PARTNER_KINDS = ["sponsor", "challenge", "invest", "other"] as const;
export const ROLES = ["owner", "editor", "viewer"] as const;

export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];
export type Role = (typeof ROLES)[number];

export const statusEnum = pgEnum("submission_status", SUBMISSION_STATUSES);
export const skillEnum = pgEnum("applicant_skill", SKILLS);
export const partnerKindEnum = pgEnum("partner_kind", PARTNER_KINDS);
export const roleEnum = pgEnum("user_role", ROLES);

const createdAt = timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const applicants = pgTable(
  "applicants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull().unique(),
    email: text("email").notNull(),
    education: text("education").notNull(),
    skill: skillEnum("skill").notNull(),
    motivation: text("motivation"),
    portfolioUrl: text("portfolio_url"),
    resumeKey: text("resume_key"),
    resumeSize: integer("resume_size"),
    status: statusEnum("status").notNull().default("new"),
    note: text("note"),
    createdAt,
  },
  (t) => [index("applicants_created_idx").on(t.createdAt), index("applicants_status_idx").on(t.status, t.createdAt)],
);

export const partners = pgTable(
  "partners",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    company: text("company").notNull(),
    contactName: text("contact_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    kind: partnerKindEnum("kind").notNull(),
    message: text("message"),
    status: statusEnum("status").notNull().default("new"),
    note: text("note"),
    createdAt,
  },
  (t) => [index("partners_created_idx").on(t.createdAt), index("partners_status_idx").on(t.status, t.createdAt)],
);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  username: text("username").notNull().unique(),
  displayName: text("display_name").notNull(),
  role: roleEnum("role").notNull(),
  passwordHash: text("password_hash").notNull(),
  mustChangePassword: boolean("must_change_password").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt,
});

export const sessions = pgTable(
  "sessions",
  {
    tokenHash: text("token_hash").primaryKey(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    // the name is copied, so the log still reads well after a user is deleted
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    actorName: text("actor_name").notNull(),
    action: text("action").notNull(),
    target: text("target"),
    detail: jsonb("detail").$type<Record<string, string | boolean>>(),
    ip: text("ip"),
    createdAt,
  },
  (t) => [index("audit_created_idx").on(t.createdAt)],
);

/** Counters shared by every running copy of the app. */
export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").primaryKey(),
    hits: integer("hits").notNull(),
    resetsAt: timestamp("resets_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("rate_limits_resets_idx").on(t.resetsAt)],
);
