import "dotenv/config";
import app from "./src/app.js";
import { validateEnv } from "./src/config/env.js";
import { connectDatabase } from "./src/config/database.js";

const env = validateEnv();

connectDatabase(env.MONGO_URI)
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
