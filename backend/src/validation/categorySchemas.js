import { z, idParams, requiredText, optionalObjectId } from "./common.js";

const priority = z.enum(["low", "medium", "high", "critical"]);
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida");

export const createCategorySchema = {
  body: z
    .object({
      name: requiredText(60),
      parent: optionalObjectId,
      defaultPriority: priority.optional(),
      color: color.optional(),
    })
    .strict(),
};

export const updateCategorySchema = {
  params: idParams,
  body: z
    .object({
      name: requiredText(60).optional(),
      defaultPriority: priority.optional(),
      color: color.optional(),
      active: z.boolean().optional(),
    })
    .strict(),
};

export const listCategoriesSchema = {
  query: z
    .object({ includeInactive: z.enum(["true", "false"]).optional() })
    .strict(),
};
