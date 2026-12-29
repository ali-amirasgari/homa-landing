// api/test/access.test.ts
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { PASSWORD, startApp, type TestApp } from "./helpers.js";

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
const someone = "00000000-0000-4000-8000-000000000000";

test("the panel is closed to visitors", async () => {
  for (const path of ["/admin/summary", "/admin/applicants", "/admin/partners", "/admin/users", "/admin/audit", `/admin/applicants/${someone}/resume`, "/admin/auth/me"]) assert.equal(await status(path, {}), 401, path);
});

test("the session cookie is out of reach of scripts and other sites", async () => {
  const res = await app.send("/admin/auth/login", { method: "POST", json: { username: "OWNER", password: PASSWORD } });
  assert.match(res.headers.get("set-cookie") ?? "", /HttpOnly; SameSite=Strict/);
});

test("roles allow only what they should", async () => {
  await app.addUser("viewer", "viewer");
  await app.addUser("editor", "editor");
  const [viewer, editor] = [await app.signIn("viewer"), await app.signIn("editor")];
  const patch = { method: "PATCH", json: { status: "accepted" } };
  assert.equal(await status("/admin/applicants", { cookie: viewer }), 200);
  assert.equal(await status(`/admin/applicants/${someone}`, { ...patch, cookie: viewer }), 403);
  assert.equal(await status(`/admin/applicants/${someone}`, { ...patch, cookie: editor }), 404); // allowed, but nobody is there
  for (const cookie of [viewer, editor]) {
    assert.equal(await status(`/admin/applicants/${someone}`, { method: "DELETE", cookie }), 403);
    assert.equal(await status("/admin/users", { cookie }), 403);
    assert.equal(await status("/admin/users", { cookie, method: "POST", json: {} }), 403);
    assert.equal(await status("/admin/audit", { cookie }), 403);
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
  assert.equal(await status("/admin/applicants", { cookie: first }), 403);
  const change = (currentPassword: string, newPassword: string) => status("/admin/auth/password", { method: "POST", cookie: first, json: { currentPassword, newPassword } });
  assert.equal(await change("wrong", "second-password-123"), 422);
  assert.equal(await change(json.password, "short"), 422);
  assert.equal(await change(json.password, "second-password-123"), 200);
  assert.equal(await status("/admin/applicants", { cookie: first }), 200);
  assert.equal(await status("/admin/applicants", { cookie: other }), 401);
});

test("losing a role, being switched off or deleted ends the session at once", async () => {
  const id = await app.addUser("temp", "editor");
  let cookie = await app.signIn("temp");
  assert.equal(await status(`/admin/users/${id}`, { method: "PATCH", cookie: owner, json: { role: "viewer" } }), 200);
  assert.equal(await status("/admin/applicants", { cookie }), 401);
  cookie = await app.signIn("temp");
  await app.send(`/admin/users/${id}`, { method: "PATCH", cookie: owner, json: { isActive: false } });
  assert.equal(await status("/admin/applicants", { cookie }), 401);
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
  const text = await (await app.send("/admin/audit", { cookie: owner })).text();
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
