import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { resetRateLimits } from "../../src/middleware/rateLimits.js";

let server;

export const startDatabase = async () => {
  server = await MongoMemoryServer.create();
  process.env.TEST_MONGO_URI = server.getUri();
  await mongoose.connect(process.env.TEST_MONGO_URI);
};

export const clearDatabase = async () => {
  resetRateLimits();
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
};

export const stopDatabase = async () => {
  await mongoose.disconnect();
  await server.stop();
};
