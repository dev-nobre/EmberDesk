import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import { api, registerCompany, createUser, auth } from "./helpers/factory.js";
import { seedDemo } from "../src/seed/seedDemo.js";
import Category from "../src/models/Category.js";
import { categoryPresets } from "../src/seed/categoryPresets.js";

before(async () => {
  await startDatabase();
  await Category.init();
});
beforeEach(clearDatabase);
after(stopDatabase);

const presetCount = categoryPresets.reduce(
  (total, group) => total + 1 + group.children.length,
  0,
);

const listCategories = (token, query = "") =>
  api().get(`/api/categories${query}`).set(auth(token));

const createCategory = (token, body) =>
  api().post("/api/categories").set(auth(token)).send(body);

test("a new company starts with the preset categories", async () => {
  const company = await registerCompany("Alpha");

  const res = await listCategories(company.token);

  assert.equal(res.status, 200);
  assert.equal(res.body.length, presetCount);
  const printer = res.body.find((category) => category.name === "Impressora");
  const children = res.body.filter(
    (category) => category.parent === printer._id,
  );
  assert.equal(children.length, 3);
});

test("seed creates the presets only once", async () => {
  const demo = {
    companyName: "Demo IT Services",
    adminName: "Demo Admin",
    adminEmail: "admin@demo.test",
    adminPassword: "demo-password-123",
  };
  await seedDemo(demo);
  await seedDemo(demo);

  assert.equal(await Category.countDocuments(), presetCount);
});

test("categories of another company are invisible and untouchable", async () => {
  const alpha = await registerCompany("Alpha");
  const beta = await registerCompany("Beta");
  const betaList = await listCategories(beta.token);
  const betaRoot = betaList.body.find((category) => !category.parent);

  const alphaList = await listCategories(alpha.token);
  assert.ok(alphaList.body.every((category) => category._id !== betaRoot._id));

  const update = await api()
    .patch(`/api/categories/${betaRoot._id}`)
    .set(auth(alpha.token))
    .send({ name: "Hijacked" });
  assert.equal(update.status, 404);

  const child = await createCategory(alpha.token, {
    name: "Intrusa",
    parent: betaRoot._id,
  });
  assert.equal(child.status, 404);
});

test("hierarchy is limited to two levels", async () => {
  const company = await registerCompany("Alpha");
  const root = await createCategory(company.token, { name: "Telefonia" });
  assert.equal(root.status, 201);

  const child = await createCategory(company.token, {
    name: "Ramal mudo",
    parent: root.body._id,
    defaultPriority: "high",
  });
  assert.equal(child.status, 201);
  assert.equal(child.body.color, root.body.color);

  const grandchild = await createCategory(company.token, {
    name: "Terceiro nível",
    parent: child.body._id,
  });
  assert.equal(grandchild.status, 400);
});

test("sibling names are unique ignoring case and accents", async () => {
  const company = await registerCompany("Alpha");

  const duplicate = await createCategory(company.token, { name: "internet" });
  assert.equal(duplicate.status, 409);

  const list = await listCategories(company.token);
  const internet = list.body.find((category) => category.name === "Internet");
  const sameNameElsewhere = await createCategory(company.token, {
    name: "Lentidão",
    parent: internet._id,
  });
  assert.equal(sameNameElsewhere.status, 409);
});

test("only admins manage categories and inactive ones are hidden", async () => {
  const company = await registerCompany("Alpha");
  const agent = await createUser(company.token, {
    role: "agent",
    email: "agent@alpha.test",
  });

  const denied = await createCategory(agent.token, { name: "Telefonia" });
  assert.equal(denied.status, 403);

  const list = await listCategories(company.token);
  const other = list.body.find((category) => category.name === "Outros");
  const deactivate = await api()
    .patch(`/api/categories/${other._id}`)
    .set(auth(company.token))
    .send({ active: false });
  assert.equal(deactivate.status, 200);

  const agentList = await listCategories(agent.token, "?includeInactive=true");
  assert.equal(agentList.body.length, presetCount - 1);

  const adminList = await listCategories(
    company.token,
    "?includeInactive=true",
  );
  assert.equal(adminList.body.length, presetCount);
});

test("invalid colour and priority are rejected", async () => {
  const company = await registerCompany("Alpha");

  const res = await createCategory(company.token, {
    name: "Telefonia",
    color: "red",
    defaultPriority: "urgent",
  });

  assert.equal(res.status, 400);
});
