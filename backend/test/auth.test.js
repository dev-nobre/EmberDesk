import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import {
  api,
  registerCompany,
  auth,
  sessionCookie,
} from "./helpers/factory.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

test("register creates a company and a super_admin", async () => {
  const { token, user } = await registerCompany("Alpha");
  assert.ok(token);
  assert.equal(user.role, "super_admin");
  assert.equal(user.company.slug, "alpha-company");
});

test("login accepts valid credentials and rejects a wrong password", async () => {
  await registerCompany("Alpha");

  const ok = await api()
    .post("/api/auth/login")
    .send({ email: "owner@alpha.test", password: "owner-password-123" });
  assert.equal(ok.status, 200);
  assert.ok(sessionCookie(ok));

  const wrong = await api()
    .post("/api/auth/login")
    .send({ email: "owner@alpha.test", password: "wrong-password" });
  assert.equal(wrong.status, 401);
});

test("me requires a valid token", async () => {
  const { token } = await registerCompany("Alpha");

  const missing = await api().get("/api/auth/me");
  assert.equal(missing.status, 401);

  const me = await api().get("/api/auth/me").set(auth(token));
  assert.equal(me.status, 200);
  assert.equal(me.body.email, "owner@alpha.test");
  assert.equal(me.body.password, undefined);
});
