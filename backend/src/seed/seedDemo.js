import Company from "../models/Company.js";
import User from "../models/User.js";
import { seedCategories } from "./seedCategories.js";

// Idempotent: running it again finds the existing records instead of duplicating them, and never resets a password.
export const seedDemo = async ({
  companyName,
  adminName,
  adminEmail,
  adminPassword,
}) => {
  const slug = companyName
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

  let company = await Company.findOne({ slug });
  const companyCreated = !company;
  if (!company) company = await Company.create({ name: companyName, slug });

  let admin = await User.findOne({ email: adminEmail.toLowerCase() });
  const adminCreated = !admin;
  if (!admin) {
    admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: "super_admin",
      company: company._id,
    });
  }

  await seedCategories(company._id);

  return { company, admin, companyCreated, adminCreated };
};
