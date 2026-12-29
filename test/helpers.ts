// test/helpers.ts
import { sql } from "drizzle-orm";
import { NextRequest } from "next/server";
import * as applicant from "@/app/api/admin/applicants/[id]/route";
import * as resume from "@/app/api/admin/applicants/[id]/resume/route";
import * as login from "@/app/api/admin/auth/login/route";
import * as logout from "@/app/api/admin/auth/logout/route";
import * as password from "@/app/api/admin/auth/password/route";
import * as partner from "@/app/api/admin/partners/[id]/route";
import * as user from "@/app/api/admin/users/[id]/route";
import * as userPassword from "@/app/api/admin/users/[id]/password/route";
import * as users from "@/app/api/admin/users/route";
import * as applicants from "@/app/api/applicants/route";
import * as health from "@/app/api/health/route";
import * as partners from "@/app/api/partners/route";
import { getServices, type Services } from "@/server/container";
import { getDatabase, type DatabaseHandle } from "@/server/db/client";
import { users as userTable, type Role } from "@/server/db/schema";
import { hashPassword } from "@/server/modules/auth/password";

export const ORIGIN = "http://localhost:3000";
export const PASSWORD = "correct-horse-battery";
const TEST_URL = process.env.TEST_DATABASE_URL ?? "postgres://homa:homa@localhost:5432/homa_test";

type Handler = (request: NextRequest, context: { params: Promise<Record<string, string>> }) => Promise<Response>;
type RouteModule = Partial<Record<string, Handler>>;

/** The same table Next.js builds from the folders in app/api. */
export const ROUTES: Record<string, RouteModule> = {
  "/health": health,
  "/applicants": applicants,
  "/partners": partners,
  "/admin/auth/login": login,
  "/admin/auth/logout": logout,
  "/admin/auth/password": password,
  "/admin/applicants/[id]": applicant,
  "/admin/applicants/[id]/resume": resume,
  "/admin/partners/[id]": partner,
  "/admin/users": users,
  "/admin/users/[id]": user,
  "/admin/users/[id]/password": userPassword,
};

interface SendOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: BodyInit;
  json?: unknown;
  cookie?: string;
}

export interface TestApp {
  database: DatabaseHandle;
  services: Services;
  send(path: string, options?: SendOptions): Promise<Response>;
  addUser(username: string, role: Role, mustChangePassword?: boolean): Promise<string>;
  signIn(username: string, password?: string): Promise<string>;
  close(): Promise<void>;
}

const UUID = /[0-9a-f]{8}-[0-9a-f-]{27}/;

/** The real route handlers on an empty test database. */
export async function startApp(): Promise<TestApp> {
  if (!new URL(TEST_URL).pathname.endsWith("_test")) throw new Error("Tests wipe the database, so its name must end in _test");
  Object.assign(process.env, { DATABASE_URL: TEST_URL, SITE_URL: ORIGIN, UPLOAD_DIR: "/tmp/homa-test-resumes" });
  const database = getDatabase();
  await database.migrate();
  await database.db.execute(sql`truncate applicants, partners, users, sessions, audit_logs, rate_limits restart identity cascade`);

  const app: TestApp = {
    database,
    services: getServices(),
    send: async (path, { method = "GET", headers, body, json, cookie } = {}) => {
      const id = UUID.exec(path)?.[0];
      const handler = ROUTES[path.replace(UUID, "[id]")]?.[method];
      if (!handler) throw new Error(`No route for ${method} ${path}`);
      const request = new NextRequest(`${ORIGIN}/api${path}`, {
        method,
        body: json === undefined ? body : JSON.stringify(json),
        headers: { origin: ORIGIN, ...(json === undefined ? {} : { "content-type": "application/json" }), ...(cookie ? { cookie } : {}), ...headers },
      });
      return handler(request, { params: Promise.resolve<Record<string, string>>(id ? { id } : {}) });
    },
    addUser: async (username, role, mustChangePassword = false) => {
      const [created] = await database.db.insert(userTable).values({ username, displayName: username, role, mustChangePassword, passwordHash: await hashPassword(PASSWORD) }).returning();
      return created?.id ?? "";
    },
    signIn: async (username, password = PASSWORD) => {
      const res = await app.send("/admin/auth/login", { method: "POST", json: { username, password } });
      if (!res.ok) throw new Error(`Sign-in failed with ${res.status}`);
      return res.headers.get("set-cookie")?.split(";")[0] ?? "";
    },
    close: () => database.close(),
  };
  return app;
}

export const student = {
  fullName: "سارا نمونه",
  phone: "۰۹۱۲ ۱۱۱ ۲۲۳۳",
  email: "Sara@Example.com",
  education: "دانشگاه نمونه، کامپیوتر",
  skill: "code",
};
export const form = (fields: Record<string, string>, resumeContent?: BlobPart): FormData => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  if (resumeContent !== undefined) data.set("resume", new Blob([resumeContent], { type: "application/pdf" }), "cv.pdf");
  return data;
};
