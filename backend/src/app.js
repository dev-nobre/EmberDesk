import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import assetRoutes from "./routes/assetRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { apiLimiter } from "./middleware/rateLimits.js";

const app = express();

app.set("trust proxy", Number(process.env.TRUST_PROXY || 0));

app.use(helmet());
app.use(requestLogger);
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5174"] }));
app.use("/api/assets/token", express.json({ limit: "10kb" }));
app.use(express.json({ limit: "100kb" }));

app.get("/health", (req, res) => {
  res.json({ status: "EmberDesk API rodando" });
});

app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/assets", assetRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
