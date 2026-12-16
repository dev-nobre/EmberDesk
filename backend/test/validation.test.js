import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import { api, registerCompany, createCustomer } from "./helpers/factory.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

const auth = (token) => ({ Authorization: `Bearer ${token}` });

test("invalid payload returns 400 in the standard format", async () => {
  const { token } = await registerCompany("Alpha");

  const res = await api()
    .post("/api/tickets")
    .set(auth(token))
    .send({ title: "", customer: "not-an-id" });

  assert.equal(res.status, 400);
  assert.equal(res.body.message, "Dados inválidos");
  const fields = res.body.errors.map((error) => error.field);
  assert.ok(fields.includes("title"));
  assert.ok(fields.includes("customer"));
  assert.ok(fields.includes("description"));
});

test("unknown fields are rejected", async () => {
  const { token } = await registerCompany("Alpha");

  const res = await api()
    .post("/api/customers")
    .set(auth(token))
    .send({ name: "Client", company: "000000000000000000000000" });

  assert.equal(res.status, 400);
});

test("query operators cannot be injected into login", async () => {
  await registerCompany("Alpha");

  const res = await api()
    .post("/api/auth/login")
    .send({ email: { $ne: null }, password: { $ne: null } });

  assert.equal(res.status, 400);
});

test("query string filters are validated", async () => {
  const { token } = await registerCompany("Alpha");

  const res = await api().get("/api/tickets?status[$ne]=open").set(auth(token));
  assert.equal(res.status, 400);

  const limit = await api().get("/api/tickets?limit=5000").set(auth(token));
  assert.equal(limit.status, 400);
});

test("invalid ids return 400 instead of 500", async () => {
  const { token } = await registerCompany("Alpha");

  const res = await api().get("/api/tickets/123").set(auth(token));

  assert.equal(res.status, 400);
});

test("empty optional strings are stored as null", async () => {
  const { token } = await registerCompany("Alpha");

  const res = await api()
    .post("/api/customers")
    .set(auth(token))
    .send({ name: "Client", email: "", phone: "" });

  assert.equal(res.status, 201);
  assert.equal(res.body.email, null);
  assert.equal(res.body.phone, null);
});

test("malformed JSON and oversized bodies are rejected", async () => {
  const { token } = await registerCompany("Alpha");
  const customer = await createCustomer(token);

  const malformed = await api()
    .post("/api/tickets")
    .set(auth(token))
    .set("Content-Type", "application/json")
    .send('{"title": ');
  assert.equal(malformed.status, 400);

  const oversized = await api()
    .post("/api/tickets")
    .set(auth(token))
    .send({
      title: "Big",
      description: "x".repeat(200 * 1024),
      customer: customer._id,
    });
  assert.equal(oversized.status, 413);
});

test("unknown routes return 404", async () => {
  const res = await api().get("/api/does-not-exist");
  assert.equal(res.status, 404);
});
