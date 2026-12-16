import "dotenv/config";
import mongoose from "mongoose";
import { z } from "zod";
import { seedDemo } from "../src/seed/seedDemo.js";

const seedEnv = z
  .object({
    MONGO_URI: z.string().regex(/^mongodb(\+srv)?:\/\//),
    SEED_COMPANY_NAME: z.string().min(2).default("Demo IT Services"),
    SEED_ADMIN_NAME: z.string().min(2).default("Demo Admin"),
    SEED_ADMIN_EMAIL: z.email(),
    SEED_ADMIN_PASSWORD: z.string().min(10),
  })
  .safeParse(process.env);

if (!seedEnv.success) {
  const names = seedEnv.error.issues.map((issue) => issue.path.join("."));
  console.error(`Defina no .env: ${[...new Set(names)].join(", ")}`);
  process.exit(1);
}

const env = seedEnv.data;

await mongoose.connect(env.MONGO_URI, {
  serverSelectionTimeoutMS: 10000,
  family: 4,
});

const result = await seedDemo({
  companyName: env.SEED_COMPANY_NAME,
  adminName: env.SEED_ADMIN_NAME,
  adminEmail: env.SEED_ADMIN_EMAIL,
  adminPassword: env.SEED_ADMIN_PASSWORD,
});

console.log(
  `Empresa: ${result.companyCreated ? "criada" : "já existia"}; super_admin: ${result.adminCreated ? "criado" : "já existia"}`,
);

await mongoose.disconnect();
