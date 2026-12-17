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
import Ticket from "../src/models/Ticket.js";
import { startOfDay } from "../src/utils/timezone.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

const stats = (token) => api().get("/api/tickets/stats").set(auth(token));

test("start of day follows the time zone", () => {
  const now = new Date("2026-03-10T02:30:00Z");

  assert.equal(
    startOfDay(now, "America/Sao_Paulo").toISOString(),
    "2026-03-09T03:00:00.000Z",
  );
  assert.equal(
    startOfDay(now, "UTC").toISOString(),
    "2026-03-10T00:00:00.000Z",
  );
});

test("stats count statuses, today's resolutions and pending work", async () => {
  const company = await registerCompany("Alpha");
  const customer = await createCustomer(company.token);
  const tickets = await Promise.all(
    [1, 2, 3, 4].map((index) =>
      createTicket(company.token, customer._id, `Ticket ${index}`),
    ),
  );

  await api()
    .post(`/api/tickets/${tickets[0]._id}/assume`)
    .set(auth(company.token));
  for (const ticket of tickets.slice(1, 3)) {
    await api()
      .patch(`/api/tickets/${ticket._id}`)
      .set(auth(company.token))
      .send({ status: "resolved" });
  }
  await Ticket.updateOne(
    { _id: tickets[2]._id },
    { resolvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
  );
  await api()
    .patch(`/api/tickets/${tickets[3]._id}`)
    .set(auth(company.token))
    .send({ priority: "critical" });

  const res = await stats(company.token);

  assert.equal(res.status, 200);
  assert.equal(res.body.total, 4);
  assert.equal(res.body.open, 1);
  assert.equal(res.body.in_progress, 1);
  assert.equal(res.body.resolved, 2);
  assert.equal(res.body.resolvedToday, 1);
  assert.equal(res.body.unassigned, 1);
  assert.equal(res.body.mine, 1);
  assert.equal(res.body.critical, 1);
  assert.equal(typeof res.body.firstResponseMinutes, "number");
});

test("stats respect company and agent scope", async () => {
  const alpha = await registerCompany("Alpha");
  const beta = await registerCompany("Beta");
  const linked = await createCustomer(alpha.token, "Linked");
  const other = await createCustomer(alpha.token, "Other");
  const betaCustomer = await createCustomer(beta.token);
  const agent = await createUser(alpha.token, {
    role: "agent",
    email: "agent@alpha.test",
  });
  await assignAgent(alpha.token, linked._id, agent.user._id);

  await createTicket(alpha.token, linked._id);
  await createTicket(alpha.token, other._id);
  await createTicket(beta.token, betaCustomer._id);

  const admin = await stats(alpha.token);
  const scoped = await stats(agent.token);

  assert.equal(admin.body.total, 2);
  assert.equal(scoped.body.total, 1);
  assert.equal(scoped.body.firstResponseMinutes, null);
});
