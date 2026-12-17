import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import {
  api,
  registerCompany,
  createCustomer,
  createTicket,
  createUser,
  auth,
} from "./helpers/factory.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

test("a company cannot read another company's tickets or customers", async () => {
  const alpha = await registerCompany("Alpha");
  const beta = await registerCompany("Beta");
  const customer = await createCustomer(alpha.token);
  const ticket = await createTicket(alpha.token, customer._id);

  const list = await api().get("/api/tickets").set(auth(beta.token));
  assert.equal(list.body.total, 0);

  const byId = await api()
    .get(`/api/tickets/${ticket._id}`)
    .set(auth(beta.token));
  assert.equal(byId.status, 404);

  const customerById = await api()
    .get(`/api/customers/${customer._id}`)
    .set(auth(beta.token));
  assert.equal(customerById.status, 404);
});

test("only admins can manage users", async () => {
  const alpha = await registerCompany("Alpha");
  const agent = await createUser(alpha.token, {
    role: "agent",
    email: "agent@alpha.test",
  });

  const res = await api().get("/api/users").set(auth(agent.token));
  assert.equal(res.status, 403);
});

test("a company cannot list or change another company's users", async () => {
  const alpha = await registerCompany("Alpha");
  const beta = await registerCompany("Beta");
  const betaAgent = await createUser(beta.token, {
    role: "agent",
    email: "agent@beta.test",
  });

  const list = await api().get("/api/users").set(auth(alpha.token));
  assert.ok(list.body.every((user) => user.email !== "agent@beta.test"));

  const update = await api()
    .patch(`/api/users/${betaAgent.user._id}`)
    .set(auth(alpha.token))
    .send({ name: "Hijacked" });
  assert.equal(update.status, 404);

  const remove = await api()
    .delete(`/api/users/${betaAgent.user._id}`)
    .set(auth(alpha.token));
  assert.equal(remove.status, 404);
});
