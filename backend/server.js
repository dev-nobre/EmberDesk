import "dotenv/config";
import mongoose from "mongoose";
import app from "./src/app.js";
import { validateEnv } from "./src/config/env.js";

const env = validateEnv();

mongoose
  .connect(env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
    family: 4,
  })
  .then(() => {
    console.log("MongoDB conectado");
    app.listen(env.PORT, () =>
      console.log(`Servidor rodando na porta ${env.PORT}`),
    );
  })
  .catch((err) => {
    console.error("Erro ao conectar no MongoDB:", err.name);
    process.exit(1);
  });
