import { z, idParams, objectId, requiredText, password } from "./common.js";

const role = z.enum(["admin", "agent"]);

export const createUserSchema = {
  body: z
    .object({
      name: requiredText(100),
      email: z.email().max(254),
      password,
      role,
    })
    .strict(),
};

export const updateUserSchema = {
  params: idParams,
  body: z
    .object({
      name: requiredText(100).optional(),
      role: role.optional(),
      active: z.boolean().optional(),
      customers: z.array(objectId).max(500).optional(),
    })
    .strict(),
};

export const userIdSchema = { params: idParams };
