import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import {
  api,
  rawApi,
  auth,
  login,
  registerCompany,
  sessionCookie,
} from "./helpers/factory.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

const sessionHeader = (res) =>
  res.headers["set-cookie"].find((cookie) =>
    cookie.startsWith("emberdesk_session="),
  );

test("login sets an HttpOnly, SameSite=Lax session cookie and no token in the body", async () => {
  await registerCompany("Alpha");
  const res = await login("owner@alpha.test", "owner-password-123");

  const cookie = sessionHeader(res);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Path=\//);
  assert.doesNotMatch(cookie, /Max-Age|Expires/);
  assert.equal(res.body.token, undefined);
});

test("remember me makes the cookie persist for 7 days", async () => {
  await registerCompany("Alpha");
  const res = await api().post("/api/auth/login").send({
    email: "owner@alpha.test",
    password: "owner-password-123",
    remember: true,
  });

  assert.match(sessionHeader(res), /Max-Age=604800/);
});

test("the cookie is Secure in production", async () => {
  await registerCompany("Alpha");
  process.env.NODE_ENV = "production";
  try {
    const res = await login("owner@alpha.test", "owner-password-123");
    assert.match(sessionHeader(res), /Secure/);
  } finally {
    process.env.NODE_ENV = "test";
  }
});

test("unsafe requests without the anti-CSRF header are refused", async () => {
  const { token } = await registerCompany("Alpha");

  const res = await rawApi()
    .post("/api/customers")
    .set(auth(token))
    .send({ name: "Client" });
  assert.equal(res.status, 403);

  const withHeader = await api()
    .post("/api/customers")
    .set(auth(token))
    .send({ name: "Client" });
  assert.equal(withHeader.status, 201);
});

test("unsafe requests from a foreign origin are refused", async () => {
  const { token } = await registerCompany("Alpha");

  const res = await api()
    .post("/api/customers")
    .set(auth(token))
    .set("Origin", "https://evil.example")
    .send({ name: "Client" });
  assert.equal(res.status, 403);

  const allowed = await api()
    .post("/api/customers")
    .set(auth(token))
    .set("Origin", "http://localhost:5173")
    .send({ name: "Client" });
  assert.equal(allowed.status, 201);
});

test("bearer tokens are no longer accepted", async () => {
  const { token } = await registerCompany("Alpha");
  const jwtValue = token.split("=")[1];

  const res = await api()
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${jwtValue}`);
  assert.equal(res.status, 401);
});

test("logout clears the session cookie", async () => {
  const { token } = await registerCompany("Alpha");

  const res = await api().post("/api/auth/logout").set(auth(token));
  assert.equal(res.status, 200);
  assert.match(sessionHeader(res), /emberdesk_session=;/);
  assert.match(sessionHeader(res), /Expires=Thu, 01 Jan 1970/);
  assert.equal(sessionCookie(res), "emberdesk_session=");
});
