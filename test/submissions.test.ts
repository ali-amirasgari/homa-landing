// test/submissions.test.ts
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { NextRequest } from "next/server";
import { POST as submitApplication } from "@/app/api/applicants/route";
import { listQuery, normalizePhone } from "@/server/shared/validation";
import { form, ORIGIN, startApp, student, type TestApp } from "./helpers";

let app: TestApp;
let owner: string;
before(async () => {
  app = await startApp();
  await app.addUser("owner", "owner");
  owner = await app.signIn("owner");
});
after(() => app.close());

const apply = (body: FormData) => app.send("/applicants", { method: "POST", body });
const listed = (query: Record<string, string> = {}) => app.services.applicants.list(listQuery.parse(query));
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
  assert.equal(res.status, 413);
  assert.ok((await res.json()).fields.resume);
});

test("a body that hides its real size is cut off while it is read", async () => {
  let sent = 0;
  const endless = new ReadableStream<Uint8Array>({
    pull(controller) {
      sent += 1024 * 1024;
      controller.enqueue(new Uint8Array(1024 * 1024));
    },
  });
  const request = new NextRequest(`${ORIGIN}/api/applicants`, { method: "POST", body: endless, duplex: "half", headers: { origin: ORIGIN, "content-type": "multipart/form-data; boundary=x" } });
  assert.equal((await submitApplication(request, { params: Promise.resolve({}) })).status, 413);
  assert.ok(sent < 10 * 1024 * 1024);
});

test("broken bodies are refused and not reported as a fault of ours", async () => {
  const headers = { "content-type": "application/json" };
  assert.equal((await app.send("/partners", { method: "POST", body: "{", headers })).status, 400);
  assert.equal((await app.send("/partners", { method: "POST", body: "null", headers })).status, 422);
  assert.equal((await app.send("/applicants", { method: "POST", body: "x", headers: { "content-type": "multipart/form-data; boundary=x" } })).status, 400);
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
  assert.equal((await listed()).total, 0);
});

test("apply, search, review, download and delete", async () => {
  assert.equal((await apply(form({ ...student, motivation: letter }))).status, 201);
  assert.equal((await apply(form(student, "%PDF-1.7 again"))).status, 409);
  assert.equal((await apply(form({ ...student, fullName: "رضا نمونه", phone: "09121112244" }, "%PDF-1.7 hello"))).status, 201);

  const list = await listed();
  const [newest] = list.items;
  assert.ok(newest);
  assert.equal(list.total, 2);
  assert.equal(newest.hasResume, true);
  assert.equal("resumeKey" in newest, false);
  assert.equal((await listed({ q: "۰۹۱۲۱۱۱۲۲۳۳" })).total, 1);
  assert.equal((await listed({ q: "%" })).total, 0);

  const path = `/admin/applicants/${newest.id}`;
  const file = await app.send(`${path}/resume`, { cookie: owner });
  assert.equal(await file.text(), "%PDF-1.7 hello");
  assert.match(file.headers.get("content-disposition") ?? "", /^attachment/);
  assert.equal(file.headers.get("x-content-type-options"), "nosniff");

  // changing one thing leaves the other as it was
  await app.send(path, { method: "PATCH", cookie: owner, json: { note: "پیگیری شود" } });
  await app.send(path, { method: "PATCH", cookie: owner, json: { status: "accepted" } });
  const [accepted] = (await listed({ status: "accepted" })).items;
  assert.equal(accepted?.note, "پیگیری شود");

  assert.equal((await app.send(path, { method: "DELETE", cookie: owner })).status, 200);
  assert.equal((await app.send(`${path}/resume`, { cookie: owner })).status, 404);
});

test("a partner request reaches the panel", async () => {
  const json = { company: "شرکت نمونه", contactName: "مریم نمونه", phone: "02112345678", email: "a@b.com", kind: "sponsor" };
  assert.equal((await app.send("/partners", { method: "POST", json })).status, 201);
  assert.equal((await app.services.partners.list(listQuery.parse({}))).items[0]?.company, "شرکت نمونه");
});
