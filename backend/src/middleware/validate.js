const sources = ["params", "query", "body"];

export const validate = (schemas) => (req, res, next) => {
  for (const source of sources) {
    const schema = schemas[source];
    if (!schema) continue;

    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      return res.status(400).json({
        message: "Dados inválidos",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    req[source] = result.data;
  }

  next();
};
