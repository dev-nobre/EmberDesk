import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import { api, registerCompany, createUser, auth } from "./helpers/factory.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

test("super_admin updates the company name and time zone", async () => {
  const owner = await registerCompany("Alpha");

  const res = await api()
    .patch("/api/company")
    .set(auth(owner.token))
    .send({ name: "Alpha Renamed", timezone: "America/Manaus" });

  assert.equal(res.status, 200);
  assert.equal(res.body.name, "Alpha Renamed");
  assert.equal(res.body.slug, "alpha-company");
  assert.equal(res.body.timezone, "America/Manaus");

  const me = await api().get("/api/auth/me").set(auth(owner.token));
  assert.equal(me.body.company.timezone, "America/Manaus");
});

test("invalid time zones and other roles are refused", async () => {
  const owner = await registerCompany("Alpha");
  const admin = await createUser(owner.token, {
    role: "admin",
    email: "admin@alpha.test",
  });

  const invalid = await api()
    .patch("/api/company")
    .set(auth(owner.token))
    .send({ timezone: "Mars/Olympus" });
  assert.equal(invalid.status, 400);

  const denied = await api()
    .patch("/api/company")
    .set(auth(admin.token))
    .send({ name: "Taken over" });
  assert.equal(denied.status, 403);

  const read = await api().get("/api/company").set(auth(admin.token));
  assert.equal(read.body.timezone, "America/Sao_Paulo");
});
