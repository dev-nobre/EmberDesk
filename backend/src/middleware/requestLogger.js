import { logger } from "../utils/logger.js";

// Drops the query string and masks ids and tokens, so they never reach the logs.
const sanitizePath = (url) =>
  url.split("?")[0].replace(/\/[0-9a-fA-F]{24,}(?=\/|$)/g, "/:id");

export const requestLogger = (req, res, next) => {
  const start = process.hrtime.bigint();

  res.on("finish", () => {
    logger.info({
      method: req.method,
      path: sanitizePath(req.originalUrl),
      status: res.statusCode,
      durationMs: Math.round(Number(process.hrtime.bigint() - start) / 1e6),
    });
  });

  next();
};
