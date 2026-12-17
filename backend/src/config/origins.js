export const allowedOrigins = (
  process.env.CORS_ORIGINS || "http://localhost:5173"
)
  .split(",")
  // Browsers send only scheme and host ("https://site"), so "https://site/" or a pasted page URL must still match.
  .map((value) => {
    const trimmed = value.trim();
    try {
      return new URL(trimmed).origin;
    } catch {
      return trimmed;
    }
  })
  .filter(Boolean);
