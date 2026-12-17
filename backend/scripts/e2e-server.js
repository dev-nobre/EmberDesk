import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

// End-to-end tests run against an in-memory database with fictitious data, never against Atlas.
process.env.JWT_SECRET = "e2e-only-secret-not-used-anywhere-else-0123456789";
process.env.NODE_ENV = "test";

const { default: app } = await import("../src/app.js");
const { seedDemo } = await import("../src/seed/seedDemo.js");
const { default: Customer } = await import("../src/models/Customer.js");

const server = await MongoMemoryServer.create();
await mongoose.connect(server.getUri());

const { company } = await seedDemo({
  companyName: "Demo IT Services",
  adminName: "Demo Admin",
  adminEmail: "admin@example.com",
  adminPassword: "e2e-password-123",
});
await Customer.create({ company: company._id, name: "Northwind Clinic" });

app.listen(5000, () => console.log("e2e api ready on 5000"));
