import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import { api, login } from "./helpers/factory.js";
import { seedDemo } from "../src/seed/seedDemo.js";
import Company from "../src/models/Company.js";
import User from "../src/models/User.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

const demo = {
  companyName: "Demo IT Services",
  adminName: "Demo Admin",
  adminEmail: "admin@demo.test",
  adminPassword: "demo-password-123",
};

test("seed is idempotent", async () => {
  const first = await seedDemo(demo);
  const second = await seedDemo({
    ...demo,
    adminPassword: "another-password-1",
  });

  assert.equal(first.companyCreated, true);
  assert.equal(first.adminCreated, true);
  assert.equal(second.companyCreated, false);
  assert.equal(second.adminCreated, false);
  assert.equal(await Company.countDocuments(), 1);
  assert.equal(await User.countDocuments(), 1);

  const res = await login(demo.adminEmail, demo.adminPassword);
  assert.equal(res.status, 200);
  assert.equal(res.body.role, "super_admin");
});

test("health reports ok while the database answers", async () => {
  const res = await api().get("/api/health");
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { status: "ok" });
});

test("health reports unavailable without exposing details", async () => {
  await mongoose.disconnect();
  try {
    const res = await api().get("/api/health");
    assert.equal(res.status, 503);
    assert.deepEqual(res.body, { status: "unavailable" });
  } finally {
    await mongoose.connect(process.env.TEST_MONGO_URI);
  }
});
