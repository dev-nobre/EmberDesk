import { test, before, after, beforeEach, mock } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import {
  api,
  registerCompany,
  createUser,
  auth,
  sessionCookie,
} from "./helpers/factory.js";
import User from "../src/models/User.js";
import Company from "../src/models/Company.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

test("company registration can be disabled", async () => {
  process.env.ALLOW_COMPANY_REGISTRATION = "false";
  try {
    const res = await api().post("/api/auth/register").send({
      companyName: "Alpha",
      name: "Owner",
      email: "owner@alpha.test",
      password: "owner-password-123",
    });
    assert.equal(res.status, 403);
  } finally {
    process.env.ALLOW_COMPANY_REGISTRATION = "true";
  }
});

test("registration leaves no orphan company when the user fails", async () => {
  const create = mock.method(User, "create", async () => {
    throw new Error("simulated failure");
  });
  try {
    const res = await api().post("/api/auth/register").send({
      companyName: "Alpha",
      name: "Owner",
      email: "owner@alpha.test",
      password: "owner-password-123",
    });
    assert.equal(res.status, 500);
    assert.equal(await Company.countDocuments(), 0);
  } finally {
    create.mock.restore();
  }
});

test("passwords need 10 characters and are hashed with cost 12", async () => {
  const short = await api().post("/api/auth/register").send({
    companyName: "Alpha",
    name: "Owner",
    email: "owner@alpha.test",
    password: "short",
  });
  assert.equal(short.status, 400);

  await registerCompany("Alpha");
  const user = await User.findOne({ email: "owner@alpha.test" });
  assert.match(user.password, /^\$2[ab]\$12\$/);
});

test("changing the password revokes older sessions", async () => {
  const { token } = await registerCompany("Alpha");

  const wrong = await api()
    .patch("/api/auth/password")
    .set(auth(token))
    .send({ currentPassword: "not-the-password", newPassword: "x".repeat(12) });
  assert.equal(wrong.status, 400);

  const changed = await api()
    .patch("/api/auth/password")
    .set(auth(token))
    .send({
      currentPassword: "owner-password-123",
      newPassword: "brand-new-password-456",
    });
  assert.equal(changed.status, 200);

  const oldSession = await api().get("/api/auth/me").set(auth(token));
  assert.equal(oldSession.status, 401);

  const newSession = await api()
    .get("/api/auth/me")
    .set(auth(sessionCookie(changed)));
  assert.equal(newSession.status, 200);

  const login = await api()
    .post("/api/auth/login")
    .send({ email: "owner@alpha.test", password: "brand-new-password-456" });
  assert.equal(login.status, 200);
});

test("deactivated users and inactive companies lose access at once", async () => {
  const alpha = await registerCompany("Alpha");
  const agent = await createUser(alpha.token, {
    role: "agent",
    email: "agent@alpha.test",
  });

  await api().delete(`/api/users/${agent.user._id}`).set(auth(alpha.token));
  const agentSession = await api().get("/api/auth/me").set(auth(agent.token));
  assert.equal(agentSession.status, 401);

  await Company.updateOne({}, { active: false });
  const ownerSession = await api().get("/api/auth/me").set(auth(alpha.token));
  assert.equal(ownerSession.status, 401);
});

test("tokens without a session version are rejected", async () => {
  const { user } = await registerCompany("Alpha");
  const legacy = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

  const res = await api()
    .get("/api/auth/me")
    .set(auth(`emberdesk_session=${legacy}`));
  assert.equal(res.status, 401);
});

test("me does not expose internal fields", async () => {
  const { token } = await registerCompany("Alpha");
  const res = await api().get("/api/auth/me").set(auth(token));
  assert.equal(res.body.password, undefined);
  assert.equal(res.body.tokenVersion, undefined);
  assert.equal(res.body.company.slug, "alpha-company");
});
