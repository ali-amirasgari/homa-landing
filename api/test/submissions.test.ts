// api/test/submissions.test.ts
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { normalizePhone } from "../src/shared/validation.js";
import { form, startApp, student, type TestApp } from "./helpers.js";

let app: TestApp;
let owner: string;
before(async () => {
  app = await startApp();
  await app.addUser("owner", "owner");
  owner = await app.signIn("owner");
});
after(() => app.close());

const apply = (body: FormData) => app.send("/applicants", { method: "POST", body });
const letter = "می‌خواهم یاد بگیرم. ".repeat(6);

test("phone numbers are normalized", () => {
  assert.equal(normalizePhone("+98 912-111-2233"), "09121112233");
  assert.equal(normalizePhone("۰۹۱۲۱۱۱۲۲۳۳"), "09121112233");
});

test("an application needs a resume or a letter", async () => {
  const res = await apply(form(student));
  assert.equal(res.status, 422);
  assert.ok((await res.json()).fields.motivation);
});

test("a file that only claims to be a PDF is refused", async () => {
  const res = await apply(form(student, "<script>alert(1)</script>"));
  assert.equal(res.status, 422);
  assert.ok((await res.json()).fields.resume);
});

test("a file over 5 MB is refused", async () => {
  const res = await apply(form(student, new Uint8Array(5 * 1024 * 1024 + 1)));
  assert.equal(res.status, 422);
  assert.ok((await res.json()).fields.resume);
});

test("javascript: links are refused", async () => {
  const res = await apply(form({ ...student, motivation: letter, portfolioUrl: "javascript:alert(1)" }));
  assert.ok((await res.json()).fields.portfolioUrl);
});

test("writes from another site are refused", async () => {
  assert.equal((await app.send("/partners", { method: "POST", json: {}, headers: { origin: "https://evil.example" } })).status, 403);
});

test("a filled honeypot is accepted but not stored", async () => {
  assert.equal((await apply(form({ website: "spam" }))).status, 201);
  assert.equal((await (await app.send("/admin/applicants", { cookie: owner })).json()).total, 0);
});

test("apply, search, review, download and delete", async () => {
  assert.equal((await apply(form({ ...student, motivation: letter }))).status, 201);
  assert.equal((await apply(form(student, "%PDF-1.7 again"))).status, 409);
  assert.equal((await apply(form({ ...student, fullName: "رضا نمونه", phone: "09121112244" }, "%PDF-1.7 hello"))).status, 201);

  const list = await (await app.send("/admin/applicants", { cookie: owner })).json();
  assert.equal(list.total, 2);
  assert.equal(list.items[0].hasResume, true);
  assert.equal("resumeKey" in list.items[0], false);
  assert.equal((await (await app.send(`/admin/applicants?q=${encodeURIComponent("۰۹۱۲۱۱۱۲۲۳۳")}`, { cookie: owner })).json()).total, 1);
  assert.equal((await (await app.send("/admin/applicants?q=%25", { cookie: owner })).json()).total, 0);

  const path = `/admin/applicants/${list.items[0].id}`;
  const file = await app.send(`${path}/resume`, { cookie: owner });
  assert.equal(await file.text(), "%PDF-1.7 hello");
  assert.match(file.headers.get("content-disposition") ?? "", /^attachment/);
  assert.equal(file.headers.get("x-content-type-options"), "nosniff");

  // changing one thing leaves the other as it was
  await app.send(path, { method: "PATCH", cookie: owner, json: { note: "پیگیری شود" } });
  await app.send(path, { method: "PATCH", cookie: owner, json: { status: "accepted" } });
  const [accepted] = (await (await app.send("/admin/applicants?status=accepted", { cookie: owner })).json()).items;
  assert.equal(accepted.note, "پیگیری شود");

  assert.equal((await app.send(path, { method: "DELETE", cookie: owner })).status, 200);
  assert.equal((await app.send(`${path}/resume`, { cookie: owner })).status, 404);
});

test("a partner request reaches the panel", async () => {
  const json = { company: "شرکت نمونه", contactName: "مریم نمونه", phone: "02112345678", email: "a@b.com", kind: "sponsor" };
  assert.equal((await app.send("/partners", { method: "POST", json })).status, 201);
  assert.equal((await (await app.send("/admin/partners", { cookie: owner })).json()).items[0].company, "شرکت نمونه");
});
