import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import { api, registerCompany } from "./helpers/factory.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

test("responses carry security headers", async () => {
  const res = await api().get("/health");
  assert.ok(res.headers["content-security-policy"]);
  assert.equal(res.headers["x-content-type-options"], "nosniff");
  assert.equal(res.headers["x-powered-by"], undefined);
});

test("repeated failed logins are rate limited", async () => {
  await registerCompany("Alpha");
  const attempt = () =>
    api()
      .post("/api/auth/login")
      .send({ email: "owner@alpha.test", password: "wrong-password" });

  for (let i = 0; i < 10; i += 1) {
    assert.equal((await attempt()).status, 401);
  }
  assert.equal((await attempt()).status, 429);
});

test("successful logins do not count toward the login limit", async () => {
  await registerCompany("Alpha");
  for (let i = 0; i < 12; i += 1) {
    const res = await api()
      .post("/api/auth/login")
      .send({ email: "owner@alpha.test", password: "owner-password-123" });
    assert.equal(res.status, 200);
  }
});

test("the public asset token route is rate limited and size limited", async () => {
  const path = `/api/assets/token/${"a".repeat(64)}`;

  const big = await api()
    .patch(path)
    .send({ specs: { notes: "x".repeat(20 * 1024) } });
  assert.equal(big.status, 413);

  let last;
  for (let i = 0; i < 61; i += 1) {
    last = await api().patch(path).send({});
  }
  assert.equal(last.status, 429);
});
