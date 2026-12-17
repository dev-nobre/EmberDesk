import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import {
  api,
  registerCompany,
  createUser,
  createCustomer,
  createTicket,
  assignAgent,
  auth,
} from "./helpers/factory.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

test("customer list carries the number of unresolved tickets", async () => {
  const company = await registerCompany("Alpha");
  const busy = await createCustomer(company.token, "Busy");
  await createCustomer(company.token, "Quiet");
  await createTicket(company.token, busy._id, "One");
  const solved = await createTicket(company.token, busy._id, "Two");
  await api()
    .patch(`/api/tickets/${solved._id}`)
    .set(auth(company.token))
    .send({ status: "resolved" });

  const res = await api().get("/api/customers").set(auth(company.token));

  const counts = Object.fromEntries(
    res.body.map((customer) => [customer.name, customer.openTickets]),
  );
  assert.deepEqual(counts, { Busy: 1, Quiet: 0 });
});

test("only admins see the agents linked to a customer", async () => {
  const company = await registerCompany("Alpha");
  const customer = await createCustomer(company.token);
  const agent = await createUser(company.token, {
    role: "agent",
    email: "agent@alpha.test",
    name: "Linked Agent",
  });
  await assignAgent(company.token, customer._id, agent.user._id);

  const asAdmin = await api()
    .get(`/api/customers/${customer._id}`)
    .set(auth(company.token));
  const asAgent = await api()
    .get(`/api/customers/${customer._id}`)
    .set(auth(agent.token));

  assert.deepEqual(
    asAdmin.body.agents.map((linked) => linked.name),
    ["Linked Agent"],
  );
  assert.equal(asAgent.status, 200);
  assert.equal(asAgent.body.agents, undefined);
});
