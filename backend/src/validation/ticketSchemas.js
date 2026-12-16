import {
  z,
  idParams,
  objectId,
  requiredText,
  optionalText,
  optionalObjectId,
  pagination,
} from "./common.js";

const status = z.enum(["open", "in_progress", "resolved"]);
const priority = z.enum(["low", "medium", "high", "critical"]);

export const createTicketSchema = {
  body: z
    .object({
      title: requiredText(200),
      description: requiredText(5000),
      customer: objectId,
      priority: priority.optional(),
      category: optionalText(100),
      asset: optionalObjectId,
    })
    .strict(),
};

export const updateTicketSchema = {
  params: idParams,
  body: z
    .object({
      title: requiredText(200).optional(),
      description: requiredText(5000).optional(),
      status: status.optional(),
      priority: priority.optional(),
      category: optionalText(100),
      assignedTo: optionalObjectId,
    })
    .strict(),
};

export const ticketIdSchema = { params: idParams };

export const listTicketsSchema = {
  query: z
    .object({
      status: status.optional(),
      priority: priority.optional(),
      customer: objectId.optional(),
      ...pagination,
    })
    .strict(),
};

export const rateTicketSchema = {
  params: idParams,
  body: z
    .object({
      score: z.number().int().min(1).max(5),
      comment: optionalText(1000),
    })
    .strict(),
};

export const commentSchema = {
  params: idParams,
  body: z.object({ body: requiredText(5000) }).strict(),
};
