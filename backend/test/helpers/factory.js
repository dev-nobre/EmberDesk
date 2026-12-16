import request from "supertest";
import app from "../../src/app.js";

export const api = () => request(app);

export const registerCompany = async (prefix) => {
  const res = await api()
    .post("/api/auth/register")
    .send({
      companyName: `${prefix} Company`,
      name: `${prefix} Owner`,
      email: `owner@${prefix.toLowerCase()}.test`,
      password: "owner-password-123",
    });
  return { token: res.body.token, user: res.body };
};

export const createUser = async (
  token,
  { role, email, name = "Test User" },
) => {
  await api()
    .post("/api/users")
    .set("Authorization", `Bearer ${token}`)
    .send({ name, email, password: "user-password-123", role });
  const res = await api()
    .post("/api/auth/login")
    .send({ email, password: "user-password-123" });
  return { token: res.body.token, user: res.body };
};

export const createCustomer = async (token, name = "Acme Client") => {
  const res = await api()
    .post("/api/customers")
    .set("Authorization", `Bearer ${token}`)
    .send({ name, email: "contact@client.test" });
  return res.body;
};

export const createTicket = async (token, customerId, title = "Printer") => {
  const res = await api()
    .post("/api/tickets")
    .set("Authorization", `Bearer ${token}`)
    .send({ title, description: "Does not print", customer: customerId });
  return res.body;
};

export const assignAgent = (token, customerId, agentId) =>
  api()
    .post(`/api/customers/${customerId}/assign`)
    .set("Authorization", `Bearer ${token}`)
    .send({ agentId });

export const createAsset = async (token, customerId) => {
  const res = await api()
    .post("/api/assets")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Workstation 01", customer: customerId });
  return res.body;
};
