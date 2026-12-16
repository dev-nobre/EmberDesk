import { z } from "zod";

const placeholder = /^<.*>$/;

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGO_URI: z
    .string()
    .regex(
      /^mongodb(\+srv)?:\/\//,
      "precisa começar com mongodb:// ou mongodb+srv://",
    )
    .refine(
      (value) => !value.includes("<"),
      "ainda contém um placeholder <...>",
    ),
  JWT_SECRET: z
    .string()
    .min(32, "precisa ter pelo menos 32 caracteres")
    .refine((value) => !placeholder.test(value), "ainda é o valor de exemplo"),
  ALLOW_COMPANY_REGISTRATION: z.enum(["true", "false"]).default("false"),
  TRUST_PROXY: z.coerce.number().int().min(0).max(10).default(0),
  CORS_ORIGINS: z.string().min(1).default("http://localhost:5173"),
});

// Fails fast at boot with the variable names only; values are never printed.
export const validateEnv = () => {
  const result = envSchema.safeParse(process.env);
  if (result.success) return result.data;

  const problems = result.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  console.error(`Variáveis de ambiente inválidas:\n${problems}`);
  process.exit(1);
};
