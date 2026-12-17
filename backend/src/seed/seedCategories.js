import Category from "../models/Category.js";
import { categoryPresets } from "./categoryPresets.js";

const findOrCreate = async (company, parent, preset, color) => {
  const existing = await Category.findOne({
    company,
    parent,
    name: preset.name,
  }).collation({ locale: "pt", strength: 2 });
  if (existing) return existing;
  return Category.create({
    company,
    parent,
    name: preset.name,
    defaultPriority: preset.defaultPriority,
    color,
  });
};

// Idempotent: existing categories (even renamed colours or priorities) are kept as they are.
export const seedCategories = async (companyId) => {
  for (const group of categoryPresets) {
    const parent = await findOrCreate(companyId, null, group, group.color);
    for (const child of group.children) {
      await findOrCreate(companyId, parent._id, child, group.color);
    }
  }
};
