import { z } from "zod";

z.config(z.locales.pt());

const emptyToNull = (value) => (value === "" ? null : value);

export const objectId = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Identificador inválido");

export const idParams = z.object({ id: objectId }).strict();

export const requiredText = (max) => z.string().trim().min(1).max(max);

export const optionalText = (max) =>
  z.string().trim().max(max).nullable().optional().transform(emptyToNull);

export const optionalEmail = z
  .union([z.literal(""), z.email().max(254)])
  .nullable()
  .optional()
  .transform(emptyToNull);

export const optionalObjectId = z
  .union([z.literal(""), objectId])
  .nullable()
  .optional()
  .transform(emptyToNull);

export const password = z
  .string()
  .min(10, "A senha precisa ter pelo menos 10 caracteres")
  .max(128);

export const pagination = {
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
};

export { z };
