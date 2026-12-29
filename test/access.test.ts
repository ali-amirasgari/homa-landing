// test/access.test.ts
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { PASSWORD, ROUTES, startApp, type TestApp } from "./helpers";

let app: TestApp;
let ownerId: string;
let owner: string;
before(async () => {
  app = await startApp();
  ownerId = await app.addUser("owner", "owner");
  owner = await app.signIn("owner");
});
after(() => app.close());
const status = async (path: string, init: Parameters<TestApp["send"]>[1]) => (await app.send(path, init)).status;
/** Reading needs the lowest permission: 404 means "allowed in, but nobody is there". */
const someone = "00000000-0000-4000-8000-000000000000";
const reads = (cookie: string) => status(`/admin/applicants/${someone}/resume`, { cookie });

test("the panel is closed to visitors", async () => {
  const open = ["/admin/auth/login", "/admin/auth/logout"];
  const closed = Object.entries(ROUTES).filter(([path]) => path.startsWith("/admin/") && !open.includes(path));
  assert.ok(closed.length > 5);
  for (const [path, handlers] of closed) {
    for (const method of ["GET", "POST", "PATCH", "DELETE"].filter((name) => handlers[name])) {
      assert.equal(await status(path.replace("[id]", someone), { method, ...(method === "GET" ? {} : { json: {} }) }), 401, `${method} ${path}`);
    }
  }
});

test("the session cookie is out of reach of scripts and other sites", async () => {
  const res = await app.send("/admin/auth/login", { method: "POST", json: { username: "OWNER", password: PASSWORD } });
  assert.match(res.headers.get("set-cookie") ?? "", /HttpOnly; SameSite=strict/i);
});

test("roles allow only what they should", async () => {
  await app.addUser("viewer", "viewer");
  await app.addUser("editor", "editor");
  const [viewer, editor] = [await app.signIn("viewer"), await app.signIn("editor")];
  const patch = { method: "PATCH", json: { status: "accepted" } };
  assert.equal(await reads(viewer), 404);
  assert.equal(await status(`/admin/applicants/${someone}`, { ...patch, cookie: viewer }), 403);
  assert.equal(await status(`/admin/applicants/${someone}`, { ...patch, cookie: editor }), 404); // allowed, but nobody is there
  for (const cookie of [viewer, editor]) {
    assert.equal(await status(`/admin/applicants/${someone}`, { method: "DELETE", cookie }), 403);
    assert.equal(await status("/admin/users", { cookie, method: "POST", json: {} }), 403);
  }
});

test("a new user replaces the first password, which ends other sessions", async () => {
  const json = { username: "Newcomer", displayName: "عضو تازه", role: "editor", password: "first-password-123" };
  const created = await app.send("/admin/users", { method: "POST", cookie: owner, json });
  assert.equal(created.status, 201);
  assert.equal("passwordHash" in (await created.json()), false);
  assert.equal(await status("/admin/users", { method: "POST", cookie: owner, json }), 409);

  const first = await app.signIn("newcomer", json.password);
  const other = await app.signIn("newcomer", json.password);
  assert.equal(await reads(first), 403);
  const change = (currentPassword: string, newPassword: string) => status("/admin/auth/password", { method: "POST", cookie: first, json: { currentPassword, newPassword } });
  assert.equal(await change("wrong", "second-password-123"), 422);
  assert.equal(await change(json.password, "short"), 422);
  assert.equal(await change(json.password, "second-password-123"), 200);
  assert.equal(await reads(first), 404);
  assert.equal(await reads(other), 401);
});

test("losing a role, being switched off or deleted ends the session at once", async () => {
  const id = await app.addUser("temp", "editor");
  let cookie = await app.signIn("temp");
  assert.equal(await status(`/admin/users/${id}`, { method: "PATCH", cookie: owner, json: { role: "viewer" } }), 200);
  assert.equal(await reads(cookie), 401);
  cookie = await app.signIn("temp");
  await app.send(`/admin/users/${id}`, { method: "PATCH", cookie: owner, json: { isActive: false } });
  assert.equal(await reads(cookie), 401);
  assert.equal(await status("/admin/auth/login", { method: "POST", json: { username: "temp", password: PASSWORD } }), 401);
  assert.equal(await status(`/admin/users/${id}`, { method: "DELETE", cookie: owner }), 200);
});

test("owners cannot lock themselves out", async () => {
  assert.equal(await status(`/admin/users/${ownerId}`, { method: "PATCH", cookie: owner, json: { role: "viewer" } }), 409);
  assert.equal(await status(`/admin/users/${ownerId}`, { method: "DELETE", cookie: owner }), 409);
});

test("two owners demoting each other at once still leaves one", async () => {
  const secondId = await app.addUser("second", "owner");
  const second = await app.signIn("second");
  const demote = (cookie: string, id: string) => status(`/admin/users/${id}`, { method: "PATCH", cookie, json: { role: "viewer" } });
  const results = await Promise.all([demote(owner, secondId), demote(second, ownerId)]);
  assert.equal(results.filter((code) => code === 200).length, 1);
  const list = await app.database.db.query.users.findMany();
  assert.equal(list.filter((user) => user.role === "owner").length, 1);
  if (results[1] === 200) owner = second;
});

test("unknown fields cannot raise a user's rights", async () => {
  const id = await app.addUser("plain", "viewer");
  assert.equal(await status(`/admin/users/${id}`, { method: "PATCH", cookie: owner, json: { passwordHash: "x" } }), 422);
});

test("what people do is logged, without passwords", async () => {
  const text = JSON.stringify(await app.services.audit.list(1));
  assert.match(text, /user\.created/);
  assert.doesNotMatch(text, /password-123|passwordHash/);
});

test("guessing a password is stopped, without locking the real user out", async () => {
  await app.addUser("target", "viewer");
  const guess = () => status("/admin/auth/login", { method: "POST", json: { username: "target", password: "guess" }, headers: { "x-forwarded-for": "203.0.113.9" } });
  const codes: number[] = [];
  for (let i = 0; i < 8; i++) codes.push(await guess());
  assert.deepEqual(codes, [401, 401, 401, 401, 401, 401, 429, 429]);
  assert.ok(await app.signIn("target"));
});

test("guesses sent at the same moment are counted too", async () => {
  await app.addUser("rushed", "viewer");
  const guess = () => status("/admin/auth/login", { method: "POST", json: { username: "rushed", password: "guess" }, headers: { "x-forwarded-for": "203.0.113.10" } });
  const codes = await Promise.all(Array.from({ length: 12 }, guess));
  assert.equal(codes.filter((code) => code === 401).length, 6);
});

test("a made-up X-Forwarded-For does not reset the count", async () => {
  await app.addUser("spoofed", "viewer");
  const guess = (n: number) => status("/admin/auth/login", { method: "POST", json: { username: "spoofed", password: "guess" }, headers: { "x-forwarded-for": `10.0.0.${n}, 203.0.113.11` } });
  const codes: number[] = [];
  for (let i = 0; i < 7; i++) codes.push(await guess(i));
  assert.equal(codes.at(-1), 429);
});
