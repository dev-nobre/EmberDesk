import { z, requiredText } from "./common.js";

export const registerSchema = {
  body: z
    .object({
      companyName: requiredText(100).regex(
        /[a-zA-Z0-9]/,
        "O nome da empresa precisa ter letras ou números",
      ),
      name: requiredText(100),
      email: z.email().max(254),
      password: z.string().min(6).max(128),
    })
    .strict(),
};

export const loginSchema = {
  body: z
    .object({
      email: z.email().max(254),
      password: z.string().min(1).max(128),
    })
    .strict(),
};
