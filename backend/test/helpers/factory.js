import request from "supertest";
import app from "../../src/app.js";

const unsafeMethods = ["post", "patch", "put", "delete"];

export const rawApi = () => request(app);

// Same as the browser client: unsafe requests carry the anti-CSRF header.
export const api = () => {
  const client = request(app);
  return {
    get: (path) => client.get(path),
    ...Object.fromEntries(
      unsafeMethods.map((method) => [
        method,
        (path) => client[method](path).set("X-Requested-With", "EmberDesk"),
      ]),
    ),
  };
};

export const sessionCookie = (res) =>
  (res.headers["set-cookie"] || [])
    .map((cookie) => cookie.split(";")[0])
    .find((cookie) => cookie.startsWith("emberdesk_session="));

export const auth = (session) => ({ Cookie: session });

export const registerCompany = async (prefix) => {
  const res = await api()
    .post("/api/auth/register")
    .send({
      companyName: `${prefix} Company`,
      name: `${prefix} Owner`,
      email: `owner@${prefix.toLowerCase()}.test`,
      password: "owner-password-123",
    });
  return { token: sessionCookie(res), user: res.body };
};

export const login = (email, password) =>
  api().post("/api/auth/login").send({ email, password });

export const createUser = async (
  token,
  { role, email, name = "Test User" },
) => {
  await api()
    .post("/api/users")
    .set(auth(token))
    .send({ name, email, password: "user-password-123", role });
  const res = await login(email, "user-password-123");
  return { token: sessionCookie(res), user: res.body };
};

export const createCustomer = async (token, name = "Acme Client") => {
  const res = await api()
    .post("/api/customers")
    .set(auth(token))
    .send({ name, email: "contact@client.test" });
  return res.body;
};

export const createTicket = async (token, customerId, title = "Printer") => {
  const res = await api()
    .post("/api/tickets")
    .set(auth(token))
    .send({ title, description: "Does not print", customer: customerId });
  return res.body;
};

export const assignAgent = (token, customerId, agentId) =>
  api()
    .post(`/api/customers/${customerId}/assign`)
    .set(auth(token))
    .send({ agentId });

export const createAsset = async (token, customerId) => {
  const res = await api()
    .post("/api/assets")
    .set(auth(token))
    .send({ name: "Workstation 01", customer: customerId });
  return res.body;
};
