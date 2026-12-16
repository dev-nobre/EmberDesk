import {
  z,
  idParams,
  objectId,
  requiredText,
  optionalText,
  optionalEmail,
} from "./common.js";

export const createCustomerSchema = {
  body: z
    .object({
      name: requiredText(120),
      email: optionalEmail,
      phone: optionalText(30),
    })
    .strict(),
};

export const updateCustomerSchema = {
  params: idParams,
  body: z
    .object({
      name: requiredText(120).optional(),
      email: optionalEmail,
      phone: optionalText(30),
      active: z.boolean().optional(),
    })
    .strict(),
};

export const customerIdSchema = { params: idParams };

export const assignAgentSchema = {
  params: idParams,
  body: z.object({ agentId: objectId }).strict(),
};
