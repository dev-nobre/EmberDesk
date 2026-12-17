export const allowedOrigins = (
  process.env.CORS_ORIGINS || "http://localhost:5173"
)
  .split(",")
  // Browsers send the Origin without a trailing slash, so "https://site/" must still match.
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);
