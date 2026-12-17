import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import {
  api,
  registerCompany,
  createUser,
  createCustomer,
  createAsset,
  assignAgent,
  auth,
} from "./helpers/factory.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

test("an asset's responsible must handle its customer", async () => {
  const company = await registerCompany("Alpha");
  const customer = await createCustomer(company.token);
  const asset = await createAsset(company.token, customer._id);
  const agent = await createUser(company.token, {
    role: "agent",
    email: "agent@alpha.test",
    name: "Field Agent",
  });

  const update = (responsible) =>
    api()
      .patch(`/api/assets/${asset._id}`)
      .set(auth(company.token))
      .send({ responsible });

  const refused = await update(agent.user._id);
  assert.equal(refused.status, 400);

  await assignAgent(company.token, customer._id, agent.user._id);
  const accepted = await update(agent.user._id);
  assert.equal(accepted.status, 200);
  assert.equal(accepted.body.responsible.name, "Field Agent");

  const cleared = await update("");
  assert.equal(cleared.body.responsible, null);
});

test("a user from another company cannot be responsible", async () => {
  const alpha = await registerCompany("Alpha");
  const beta = await registerCompany("Beta");
  const customer = await createCustomer(alpha.token);

  const res = await api().post("/api/assets").set(auth(alpha.token)).send({
    name: "Workstation 02",
    customer: customer._id,
    responsible: beta.user._id,
  });

  assert.equal(res.status, 400);
});
