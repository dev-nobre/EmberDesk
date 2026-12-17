import { z, requiredText } from "./common.js";
import { isValidTimeZone } from "../utils/timezone.js";

export const updateCompanySchema = {
  body: z
    .object({
      name: requiredText(120).optional(),
      timezone: z
        .string()
        .max(64)
        .refine(isValidTimeZone, "Fuso horário inválido")
        .optional(),
    })
    .strict(),
};
