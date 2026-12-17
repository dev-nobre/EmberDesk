import {
  z,
  idParams,
  objectId,
  requiredText,
  optionalText,
  optionalObjectId,
} from "./common.js";

const assetType = z.enum([
  "computer",
  "monitor",
  "printer",
  "server",
  "router",
  "other",
]);
const assetStatus = z.enum(["operational", "maintenance", "retired"]);

const macAddress = z
  .union([
    z.literal(""),
    z
      .string()
      .trim()
      .regex(
        /^([0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}$/,
        "Endereço MAC inválido",
      ),
  ])
  .nullable()
  .optional()
  .transform((value) => (value === "" ? null : value));

export const specsSchema = z
  .record(
    z.string().min(1).max(50),
    z.union([z.string().max(200), z.number(), z.boolean()]),
  )
  .refine((specs) => Object.keys(specs).length <= 30, {
    message: "Máximo de 30 especificações",
  });

export const createAssetSchema = {
  body: z
    .object({
      name: requiredText(120),
      customer: objectId,
      type: assetType.optional(),
      status: assetStatus.optional(),
      serialNumber: optionalText(100),
      assignedTo: optionalText(100),
      responsible: optionalObjectId,
      macAddress,
      specs: specsSchema.optional(),
    })
    .strict(),
};

export const updateAssetSchema = {
  params: idParams,
  body: z
    .object({
      name: requiredText(120).optional(),
      type: assetType.optional(),
      status: assetStatus.optional(),
      serialNumber: optionalText(100),
      assignedTo: optionalText(100),
      responsible: optionalObjectId,
      macAddress,
      specs: specsSchema.optional(),
    })
    .strict(),
};

export const assetIdSchema = { params: idParams };

export const listAssetsSchema = {
  query: z
    .object({
      customer: objectId.optional(),
      type: assetType.optional(),
      status: assetStatus.optional(),
    })
    .strict(),
};

const deviceText = (max) => z.string().trim().max(max);

// Fields a desktop client may report; anything else is rejected.
const deviceSpecsSchema = z
  .object({
    hostname: deviceText(100),
    osUser: deviceText(100),
    os: deviceText(100),
    cpu: deviceText(150),
    ram: deviceText(30),
    ramUsagePercent: z.number().min(0).max(100),
    cpuTemperatureC: z.number().min(-50).max(150),
  })
  .partial()
  .strict();

export const updateByTokenSchema = {
  params: z
    .object({
      clientToken: z.string().regex(/^[0-9a-f]{64}$/, "Token inválido"),
    })
    .strict(),
  body: z
    .object({
      macAddress,
      specs: deviceSpecsSchema.optional(),
    })
    .strict(),
};
