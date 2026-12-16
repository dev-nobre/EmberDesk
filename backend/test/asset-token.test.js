import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startDatabase, clearDatabase, stopDatabase } from "./helpers/db.js";
import { api, registerCompany, createCustomer } from "./helpers/factory.js";
import Asset from "../src/models/Asset.js";
import { hashClientToken } from "../src/utils/clientToken.js";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

const auth = (token) => ({ Authorization: `Bearer ${token}` });

const setup = async () => {
  const { token } = await registerCompany("Alpha");
  const customer = await createCustomer(token);
  const created = await api()
    .post("/api/assets")
    .set(auth(token))
    .send({ name: "Workstation", customer: customer._id });
  return { token, asset: created.body };
};

test("the client token is shown once and only its hash is stored", async () => {
  const { token, asset } = await setup();
  assert.match(asset.clientToken, /^[0-9a-f]{64}$/);
  assert.equal(asset.clientTokenHash, undefined);

  const stored = await Asset.findById(asset._id).select("+clientTokenHash");
  assert.equal(stored.clientTokenHash, hashClientToken(asset.clientToken));
  assert.notEqual(stored.clientTokenHash, asset.clientToken);

  const list = await api().get("/api/assets").set(auth(token));
  const byId = await api().get(`/api/assets/${asset._id}`).set(auth(token));
  for (const body of [list.body[0], byId.body]) {
    assert.equal(body.clientToken, undefined);
    assert.equal(body.clientTokenHash, undefined);
  }
});

test("the device updates its asset with a strict schema", async () => {
  const { asset } = await setup();
  const path = `/api/assets/token/${asset.clientToken}`;

  const ok = await api()
    .patch(path)
    .send({ specs: { hostname: "PC-01", ram: "16 GB", ramUsagePercent: 42 } });
  assert.equal(ok.status, 200);

  const stored = await Asset.findById(asset._id);
  assert.equal(stored.specs.hostname, "PC-01");

  const unknownField = await api()
    .patch(path)
    .send({ specs: { password: "secret" } });
  assert.equal(unknownField.status, 400);

  const wrongType = await api()
    .patch(path)
    .send({ specs: { cpuTemperatureC: "hot" } });
  assert.equal(wrongType.status, 400);

  const unknownToken = await api()
    .patch(`/api/assets/token/${"b".repeat(64)}`)
    .send({});
  assert.equal(unknownToken.status, 404);
});

test("regenerating the token invalidates the previous one", async () => {
  const { token, asset } = await setup();

  const regenerated = await api()
    .post(`/api/assets/${asset._id}/token`)
    .set(auth(token));
  assert.equal(regenerated.status, 200);
  assert.notEqual(regenerated.body.clientToken, asset.clientToken);

  const oldToken = await api()
    .patch(`/api/assets/token/${asset.clientToken}`)
    .send({});
  assert.equal(oldToken.status, 404);

  const newToken = await api()
    .patch(`/api/assets/token/${regenerated.body.clientToken}`)
    .send({});
  assert.equal(newToken.status, 200);
});
