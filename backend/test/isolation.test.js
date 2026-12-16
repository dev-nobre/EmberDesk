import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import {
  api,
  registerCompany,
  createCustomer,
  createTicket,
  createUser,
} from "./helpers/factory.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

test("a company cannot read another company's tickets or customers", async () => {
  const alpha = await registerCompany("Alpha");
  const beta = await registerCompany("Beta");
  const customer = await createCustomer(alpha.token);
  const ticket = await createTicket(alpha.token, customer._id);

  const list = await api()
    .get("/api/tickets")
    .set("Authorization", `Bearer ${beta.token}`);
  assert.equal(list.body.total, 0);

  const byId = await api()
    .get(`/api/tickets/${ticket._id}`)
    .set("Authorization", `Bearer ${beta.token}`);
  assert.equal(byId.status, 404);

  const customerById = await api()
    .get(`/api/customers/${customer._id}`)
    .set("Authorization", `Bearer ${beta.token}`);
  assert.equal(customerById.status, 404);
});

test("only admins can manage users", async () => {
  const alpha = await registerCompany("Alpha");
  const agent = await createUser(alpha.token, {
    role: "agent",
    email: "agent@alpha.test",
  });

  const res = await api()
    .get("/api/users")
    .set("Authorization", `Bearer ${agent.token}`);
  assert.equal(res.status, 403);
});
