export const notFound = (req, res) => {
  res.status(404).json({ message: "Rota não encontrada" });
};

export const errorHandler = (err, req, res, _next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON inválido" });
  }

  if (err.type === "entity.too.large") {
    return res
      .status(413)
      .json({ message: "Corpo da requisição muito grande" });
  }

  console.error(`[error] ${err.name}: ${err.message}`);
  res.status(500).json({ message: "Erro interno do servidor" });
};
