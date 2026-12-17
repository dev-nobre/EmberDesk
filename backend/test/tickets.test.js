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
import Counter from "../src/models/Counter.js";

before(async () => {
  await startDatabase();
  await Promise.all([Ticket.init(), Counter.init()]);
});
beforeEach(clearDatabase);
after(stopDatabase);

const findCategory = async (token, name) => {
  const res = await api().get("/api/categories").set(auth(token));
  return res.body.find((category) => category.name === name);
};

const search = (token, query) =>
  api().get("/api/tickets").query(query).set(auth(token));

const patch = (token, id, body) =>
  api().patch(`/api/tickets/${id}`).set(auth(token)).send(body);

test("tickets are numbered per company without gaps, even concurrently", async () => {
  const alpha = await registerCompany("Alpha");
  const beta = await registerCompany("Beta");
  const alphaCustomer = await createCustomer(alpha.token);
  const betaCustomer = await createCustomer(beta.token);

  const created = await Promise.all(
    Array.from({ length: 8 }, (_, index) =>
      createTicket(alpha.token, alphaCustomer._id, `Ticket ${index}`),
    ),
  );
  const betaTicket = await createTicket(beta.token, betaCustomer._id);

  const numbers = created.map((ticket) => ticket.number).sort((a, b) => a - b);
  assert.deepEqual(numbers, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(betaTicket.number, 1);
});

test("category gives the default priority unless one is chosen", async () => {
  const company = await registerCompany("Alpha");
  const customer = await createCustomer(company.token);
  const offline = await findCategory(company.token, "Sem conexão");

  const suggested = await api()
    .post("/api/tickets")
    .set(auth(company.token))
    .send({
      title: "Office offline",
      description: "No network",
      customer: customer._id,
      category: offline._id,
    });
  assert.equal(suggested.status, 201);
  assert.equal(suggested.body.priority, "critical");
  assert.equal(suggested.body.category.parent.name, "Internet");

  const chosen = await api()
    .post("/api/tickets")
    .set(auth(company.token))
    .send({
      title: "Office offline",
      description: "No network",
      customer: customer._id,
      category: offline._id,
      priority: "low",
    });
  assert.equal(chosen.body.priority, "low");
});

test("categories from another company are refused", async () => {
  const alpha = await registerCompany("Alpha");
  const beta = await registerCompany("Beta");
  const customer = await createCustomer(alpha.token);
  const betaCategory = await findCategory(beta.token, "Internet");

  const res = await api().post("/api/tickets").set(auth(alpha.token)).send({
    title: "T",
    description: "D",
    customer: customer._id,
    category: betaCategory._id,
  });

  assert.equal(res.status, 400);
});

test("search matches every term across title, customer, requester and category ignoring accents", async () => {
  const company = await registerCompany("Alpha");
  const clinic = await createCustomer(company.token, "Clínica São Lucas");
  const school = await createCustomer(company.token, "Escola Central");
  const printer = await findCategory(company.token, "Papel atolado");

  const target = await api()
    .post("/api/tickets")
    .set(auth(company.token))
    .send({
      title: "Bandeja travada",
      description: "Folhas presas",
      customer: clinic._id,
      category: printer._id,
    });
  await createTicket(company.token, school._id, "Bandeja travada");

  const accents = await search(company.token, { q: "clinica IMPRESSORA" });
  assert.deepEqual(
    accents.body.tickets.map((ticket) => ticket._id),
    [target.body._id],
  );

  const requester = await search(company.token, { q: "alpha owner bandeja" });
  assert.equal(requester.body.total, 2);

  const number = await search(company.token, {
    q: `#${target.body.number} sao`,
  });
  assert.equal(number.body.total, 1);

  const none = await search(company.token, { q: "clinica escola" });
  assert.equal(none.body.total, 0);
});

test("search terms are treated as text, not patterns", async () => {
  const company = await registerCompany("Alpha");
  const customer = await createCustomer(company.token);
  await createTicket(company.token, customer._id, "Printer");

  const res = await search(company.token, { q: ".* (a+)+$" });

  assert.equal(res.status, 200);
  assert.equal(res.body.total, 0);
});

test("renaming a customer keeps the search up to date", async () => {
  const company = await registerCompany("Alpha");
  const customer = await createCustomer(company.token, "Old Name");
  await createTicket(company.token, customer._id);

  await api()
    .patch(`/api/customers/${customer._id}`)
    .set(auth(company.token))
    .send({ name: "Padaria Estrela" });

  const res = await search(company.token, { q: "estrela" });
  assert.equal(res.body.total, 1);
});

test("list returns counts per status and filters by parent category", async () => {
  const company = await registerCompany("Alpha");
  const customer = await createCustomer(company.token);
  const internet = await findCategory(company.token, "Internet");
  const wifi = await findCategory(company.token, "Wi-Fi");

  const first = await api().post("/api/tickets").set(auth(company.token)).send({
    title: "Wi-Fi down",
    description: "D",
    customer: customer._id,
    category: wifi._id,
  });
  await createTicket(company.token, customer._id, "Printer");
  await patch(company.token, first.body._id, { status: "resolved" });

  const all = await search(company.token, { status: "open" });
  assert.equal(all.body.total, 1);
  assert.deepEqual(all.body.counts, {
    open: 1,
    in_progress: 0,
    resolved: 1,
    all: 2,
  });

  const byParent = await search(company.token, { category: internet._id });
  assert.equal(byParent.body.total, 1);
  assert.equal(byParent.body.tickets[0].category.name, "Wi-Fi");
});

test("assume, first response, resolution and reopening", async () => {
  const company = await registerCompany("Alpha");
  const customer = await createCustomer(company.token);
  const agent = await createUser(company.token, {
    role: "agent",
    email: "agent@alpha.test",
  });
  await assignAgent(company.token, customer._id, agent.user._id);
  const ticket = await createTicket(company.token, customer._id);
  assert.equal(ticket.firstResponseAt, null);

  const assumed = await api()
    .post(`/api/tickets/${ticket._id}/assume`)
    .set(auth(agent.token));
  assert.equal(assumed.status, 200);
  assert.equal(assumed.body.status, "in_progress");
  assert.equal(assumed.body.assignedTo._id, agent.user._id);
  assert.ok(assumed.body.firstResponseAt);

  const mine = await search(agent.token, { assignedTo: "me" });
  assert.equal(mine.body.total, 1);

  const resolved = await patch(agent.token, ticket._id, {
    status: "resolved",
  });
  assert.ok(resolved.body.resolvedAt);
  await api()
    .post(`/api/tickets/${ticket._id}/rate`)
    .set(auth(company.token))
    .send({ score: 5 });

  const reopened = await patch(agent.token, ticket._id, { status: "open" });
  assert.equal(reopened.body.resolvedAt, null);
  assert.equal(reopened.body.rating.score, null);
  assert.ok(reopened.body.firstResponseAt);
});

test("a comment from someone other than the requester is the first response", async () => {
  const company = await registerCompany("Alpha");
  const customer = await createCustomer(company.token);
  const agent = await createUser(company.token, {
    role: "agent",
    email: "agent@alpha.test",
  });
  await assignAgent(company.token, customer._id, agent.user._id);
  const ticket = await createTicket(company.token, customer._id);

  await api()
    .post(`/api/tickets/${ticket._id}/comments`)
    .set(auth(company.token))
    .send({ body: "More details" });
  let detail = await api()
    .get(`/api/tickets/${ticket._id}`)
    .set(auth(company.token));
  assert.equal(detail.body.firstResponseAt, null);

  await api()
    .post(`/api/tickets/${ticket._id}/comments`)
    .set(auth(agent.token))
    .send({ body: "On my way" });
  detail = await api()
    .get(`/api/tickets/${ticket._id}`)
    .set(auth(company.token));
  assert.ok(detail.body.firstResponseAt);
  assert.equal(detail.body.comments.length, 2);
});

test("only agents linked to the customer can be assigned", async () => {
  const company = await registerCompany("Alpha");
  const customer = await createCustomer(company.token);
  const outsider = await createUser(company.token, {
    role: "agent",
    email: "outsider@alpha.test",
  });
  const ticket = await createTicket(company.token, customer._id);

  const refused = await patch(company.token, ticket._id, {
    assignedTo: outsider.user._id,
  });
  assert.equal(refused.status, 400);

  await assignAgent(company.token, customer._id, outsider.user._id);
  const accepted = await patch(company.token, ticket._id, {
    assignedTo: outsider.user._id,
  });
  assert.equal(accepted.status, 200);
});

test("search text is never returned by the API", async () => {
  const company = await registerCompany("Alpha");
  const customer = await createCustomer(company.token);
  const ticket = await createTicket(company.token, customer._id);

  const list = await search(company.token, {});
  const updated = await patch(company.token, ticket._id, { title: "New" });

  assert.equal(ticket.searchText, undefined);
  assert.equal(list.body.tickets[0].searchText, undefined);
  assert.equal(updated.body.searchText, undefined);
});
