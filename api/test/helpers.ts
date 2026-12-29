// api/test/helpers.ts
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { sql } from "drizzle-orm";
import { createApp } from "../src/app.js";
import { loadEnv } from "../src/config/env.js";
import { connect, type DatabaseHandle } from "../src/db/client.js";
import { users, type Role } from "../src/db/schema.js";
import { hashPassword } from "../src/modules/auth/password.js";

export const ORIGIN = "http://localhost:3000";
export const PASSWORD = "correct-horse-battery";
const TEST_URL = process.env.TEST_DATABASE_URL ?? "postgres://homa:homa@localhost:5432/homa_test";

export interface TestApp {
  database: DatabaseHandle;
  send(path: string, init?: RequestInit & { cookie?: string; json?: unknown }): Promise<Response>;
  addUser(username: string, role: Role, mustChangePassword?: boolean): Promise<string>;
  signIn(username: string, password?: string): Promise<string>;
  close(): Promise<void>;
}

/** A real server on an empty test database. */
export async function startApp(): Promise<TestApp> {
  if (!new URL(TEST_URL).pathname.endsWith("_test")) throw new Error("Tests wipe the database, so its name must end in _test");
  const env = loadEnv({ NODE_ENV: "test", DATABASE_URL: TEST_URL, WEB_ORIGIN: ORIGIN, UPLOAD_DIR: "/tmp/homa-test-resumes" });
  const database = connect(env.DATABASE_URL);
  await database.migrate();
  await database.db.execute(sql`truncate applicants, partners, users, sessions, audit_logs restart identity cascade`);
  const server: Server = createApp(database.db, env).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;

  const app: TestApp = {
    database,
    send: (path, { cookie, json, headers, ...init } = {}) =>
      fetch(base + path, {
        ...init,
        ...(json === undefined ? {} : { body: JSON.stringify(json) }),
        headers: { origin: ORIGIN, ...(json === undefined ? {} : { "content-type": "application/json" }), ...(cookie ? { cookie } : {}), ...headers },
      }),
    addUser: async (username, role, mustChangePassword = false) => {
      const [user] = await database.db.insert(users).values({ username, displayName: username, role, mustChangePassword, passwordHash: await hashPassword(PASSWORD) }).returning();
      return user?.id ?? "";
    },
    signIn: async (username, password = PASSWORD) => {
      const res = await app.send("/admin/auth/login", { method: "POST", json: { username, password } });
      if (!res.ok) throw new Error(`Sign-in failed with ${res.status}`);
      return res.headers.get("set-cookie")?.split(";")[0] ?? "";
    },
    close: async () => {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
      await database.close();
    },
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
export const form = (fields: Record<string, string>, resume?: BlobPart): FormData => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  if (resume !== undefined) data.set("resume", new Blob([resume], { type: "application/pdf" }), "cv.pdf");
  return data;
};
