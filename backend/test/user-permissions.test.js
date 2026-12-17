import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import {
  api,
  registerCompany,
  createUser,
  createCustomer,
  auth,
} from "./helpers/factory.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

const setupTeam = async () => {
  const owner = await registerCompany("Alpha");
  const admin = await createUser(owner.token, {
    role: "admin",
    email: "admin@alpha.test",
  });
  const otherAdmin = await createUser(owner.token, {
    role: "admin",
    email: "admin2@alpha.test",
  });
  const agent = await createUser(owner.token, {
    role: "agent",
    email: "agent@alpha.test",
  });
  return { owner, admin, otherAdmin, agent };
};

const deactivate = (actor, target) =>
  api().delete(`/api/users/${target.user._id}`).set(auth(actor.token));

const rename = (actor, target) =>
  api()
    .patch(`/api/users/${target.user._id}`)
    .set(auth(actor.token))
    .send({ name: "Renamed" });

test("admin can only manage agents", async () => {
  const { owner, admin, otherAdmin, agent } = await setupTeam();

  assert.equal((await rename(admin, otherAdmin)).status, 403);
  assert.equal((await rename(admin, owner)).status, 403);
  assert.equal((await deactivate(admin, otherAdmin)).status, 403);
  assert.equal((await deactivate(admin, owner)).status, 403);
  assert.equal((await rename(admin, agent)).status, 200);
  assert.equal((await deactivate(admin, agent)).status, 200);

  const createAdmin = await api()
    .post("/api/users")
    .set(auth(admin.token))
    .send({
      name: "New Admin",
      email: "new@alpha.test",
      password: "user-password-123",
      role: "admin",
    });
  assert.equal(createAdmin.status, 403);

  const promote = await api()
    .patch(`/api/users/${agent.user._id}`)
    .set(auth(admin.token))
    .send({ role: "admin" });
  assert.equal(promote.status, 403);
});

test("super_admin manages admins and agents but not itself", async () => {
  const { owner, admin, agent } = await setupTeam();

  assert.equal((await rename(owner, admin)).status, 200);
  assert.equal((await rename(owner, agent)).status, 200);
  assert.equal((await deactivate(owner, owner)).status, 403);
  assert.equal((await deactivate(owner, admin)).status, 200);
});

test("nobody deactivates themselves", async () => {
  const { admin } = await setupTeam();

  assert.equal((await deactivate(admin, admin)).status, 403);

  const selfUpdate = await api()
    .patch(`/api/users/${admin.user._id}`)
    .set(auth(admin.token))
    .send({ active: false });
  assert.equal(selfUpdate.status, 403);
});

test("user listing never exposes password hashes", async () => {
  const { owner } = await setupTeam();
  const res = await api().get("/api/users").set(auth(owner.token));
  assert.equal(res.status, 200);
  assert.ok(res.body.every((user) => user.password === undefined));
});

test("an agent's customers are replaced in one update, only with own customers", async () => {
  const owner = await registerCompany("Alpha");
  const beta = await registerCompany("Beta");
  const agent = await createUser(owner.token, {
    role: "agent",
    email: "agent@alpha.test",
  });
  const first = await createCustomer(owner.token, "First");
  const second = await createCustomer(owner.token, "Second");
  const foreign = await createCustomer(beta.token, "Foreign");

  const update = (customers) =>
    api()
      .patch(`/api/users/${agent.user._id}`)
      .set(auth(owner.token))
      .send({ customers });

  const linked = await update([first._id, second._id, first._id]);
  assert.equal(linked.status, 200);
  assert.deepEqual(linked.body.customers, [first._id, second._id]);

  const refused = await update([first._id, foreign._id]);
  assert.equal(refused.status, 400);

  const list = await api().get("/api/customers").set(auth(agent.token));
  assert.equal(list.body.length, 2);

  const cleared = await update([]);
  assert.deepEqual(cleared.body.customers, []);
});
