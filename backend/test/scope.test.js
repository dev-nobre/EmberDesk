import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import {
  api,
  registerCompany,
  createUser,
  createCustomer,
  createTicket,
  createAsset,
  assignAgent,
} from "./helpers/factory.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

const auth = (token) => ({ Authorization: `Bearer ${token}` });

const setupTwoCompanies = async () => {
  const alpha = await registerCompany("Alpha");
  const beta = await registerCompany("Beta");
  const alphaCustomer = await createCustomer(alpha.token, "Alpha Client");
  const betaCustomer = await createCustomer(beta.token, "Beta Client");
  const betaAsset = await createAsset(beta.token, betaCustomer._id);
  const betaAgent = await createUser(beta.token, {
    role: "agent",
    email: "agent@beta.test",
  });
  return { alpha, beta, alphaCustomer, betaCustomer, betaAsset, betaAgent };
};

test("references from another company are refused", async () => {
  const { alpha, alphaCustomer, betaCustomer, betaAsset, betaAgent } =
    await setupTwoCompanies();

  const foreignCustomer = await api()
    .post("/api/tickets")
    .set(auth(alpha.token))
    .send({ title: "T", description: "D", customer: betaCustomer._id });
  assert.equal(foreignCustomer.status, 404);

  const foreignAsset = await api()
    .post("/api/tickets")
    .set(auth(alpha.token))
    .send({
      title: "T",
      description: "D",
      customer: alphaCustomer._id,
      asset: betaAsset._id,
    });
  assert.equal(foreignAsset.status, 400);

  const ticket = await createTicket(alpha.token, alphaCustomer._id);
  const foreignAssignee = await api()
    .patch(`/api/tickets/${ticket._id}`)
    .set(auth(alpha.token))
    .send({ assignedTo: betaAgent.user._id });
  assert.equal(foreignAssignee.status, 400);

  const assetForForeignCustomer = await api()
    .post("/api/assets")
    .set(auth(alpha.token))
    .send({ name: "PC", customer: betaCustomer._id });
  assert.equal(assetForForeignCustomer.status, 404);

  const foreignAgentLink = await assignAgent(
    alpha.token,
    alphaCustomer._id,
    betaAgent.user._id,
  );
  assert.equal(foreignAgentLink.status, 404);
});

test("a company cannot change or delete another company's records", async () => {
  const { alpha, beta, betaCustomer, betaAsset } = await setupTwoCompanies();
  const betaTicket = await createTicket(beta.token, betaCustomer._id);

  const requests = [
    api().patch(`/api/tickets/${betaTicket._id}`).send({ status: "resolved" }),
    api().post(`/api/tickets/${betaTicket._id}/comments`).send({ body: "x" }),
    api().delete(`/api/tickets/${betaTicket._id}`),
    api().patch(`/api/customers/${betaCustomer._id}`).send({ name: "x" }),
    api().patch(`/api/assets/${betaAsset._id}`).send({ name: "x" }),
    api().delete(`/api/assets/${betaAsset._id}`),
    api().get(`/api/assets/${betaAsset._id}`),
  ];

  for (const request of requests) {
    const res = await request.set(auth(alpha.token));
    assert.equal(res.status, 404, `${res.req.method} ${res.req.path}`);
  }
});

test("an agent without linked customers sees nothing", async () => {
  const alpha = await registerCompany("Alpha");
  const customer = await createCustomer(alpha.token);
  const ticket = await createTicket(alpha.token, customer._id);
  const asset = await createAsset(alpha.token, customer._id);
  const agent = await createUser(alpha.token, {
    role: "agent",
    email: "agent@alpha.test",
  });

  const customers = await api().get("/api/customers").set(auth(agent.token));
  assert.deepEqual(customers.body, []);

  const assets = await api().get("/api/assets").set(auth(agent.token));
  assert.deepEqual(assets.body, []);

  const tickets = await api().get("/api/tickets").set(auth(agent.token));
  assert.equal(tickets.body.total, 0);

  for (const path of [
    `/api/customers/${customer._id}`,
    `/api/assets/${asset._id}`,
    `/api/tickets/${ticket._id}`,
  ]) {
    const res = await api().get(path).set(auth(agent.token));
    assert.equal(res.status, 404, path);
  }

  const rate = await api()
    .post(`/api/tickets/${ticket._id}/rate`)
    .set(auth(agent.token))
    .send({ score: 5 });
  assert.equal(rate.status, 404);
});

test("an agent only works within linked customers", async () => {
  const alpha = await registerCompany("Alpha");
  const linked = await createCustomer(alpha.token, "Linked");
  const other = await createCustomer(alpha.token, "Other");
  await createTicket(alpha.token, other._id, "Other ticket");
  const agent = await createUser(alpha.token, {
    role: "agent",
    email: "agent@alpha.test",
  });
  await assignAgent(alpha.token, linked._id, agent.user._id);

  const created = await api()
    .post("/api/tickets")
    .set(auth(agent.token))
    .send({ title: "Mine", description: "D", customer: linked._id });
  assert.equal(created.status, 201);

  const outside = await api()
    .post("/api/tickets")
    .set(auth(agent.token))
    .send({ title: "Not mine", description: "D", customer: other._id });
  assert.equal(outside.status, 404);

  const list = await api().get("/api/tickets").set(auth(agent.token));
  assert.deepEqual(
    list.body.tickets.map((ticket) => ticket.title),
    ["Mine"],
  );

  const filtered = await api()
    .get(`/api/tickets?customer=${other._id}`)
    .set(auth(agent.token));
  assert.equal(filtered.body.total, 0);

  const customers = await api().get("/api/customers").set(auth(agent.token));
  assert.deepEqual(
    customers.body.map((customer) => customer.name),
    ["Linked"],
  );
});
