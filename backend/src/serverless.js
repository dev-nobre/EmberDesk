import app from "./app.js";
import { validateEnv } from "./config/env.js";
import { connectDatabase } from "./config/database.js";

const env = validateEnv();

// Entry point for Vercel Functions: same Express app, connection reused between requests.
export default async function handler(req, res) {
  try {
    await connectDatabase(env.MONGO_URI);
  } catch (error) {
    console.error("Erro ao conectar no MongoDB:", error.name);
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ message: "Serviço indisponível" }));
    return;
  }
  return app(req, res);
}
