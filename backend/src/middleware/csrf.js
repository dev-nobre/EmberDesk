import { allowedOrigins } from "../config/origins.js";

const safeMethods = ["GET", "HEAD", "OPTIONS"];

// A cross-site page cannot send a custom header without a CORS preflight, and only allowed origins pass the preflight.
export const csrfProtection = (req, res, next) => {
  if (safeMethods.includes(req.method)) return next();

  const origin = req.headers.origin;
  const originAllowed = !origin || allowedOrigins.includes(origin);

  if (!originAllowed || req.headers["x-requested-with"] !== "EmberDesk") {
    return res.status(403).json({ message: "Requisição recusada" });
  }

  next();
};
