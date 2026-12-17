import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import assetRoutes, { assetTokenRoutes } from "./routes/assetRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { apiLimiter } from "./middleware/rateLimits.js";
import { csrfProtection } from "./middleware/csrf.js";
import { allowedOrigins } from "./config/origins.js";

const app = express();

app.set("trust proxy", Number(process.env.TRUST_PROXY || 0));

app.use(helmet());
app.use(requestLogger);
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use("/api/assets/token", express.json({ limit: "10kb" }));
app.use(express.json({ limit: "100kb" }));

app.use("/api", apiLimiter);
app.use("/api/health", healthRoutes);
app.use("/api/assets/token", assetTokenRoutes);
app.use("/api", csrfProtection);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/assets", assetRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/company", companyRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
