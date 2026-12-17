const normalizeOrigin = (value) => {
  // Browsers send only scheme and host ("https://site"), so "https://site/", quotes or a pasted page URL must still match.
  const trimmed = value.trim().replace(/^["']|["']$/g, "");
  try {
    return new URL(trimmed).origin;
  } catch {
    return trimmed;
  }
};

const configured = (process.env.CORS_ORIGINS || "http://localhost:5173")
  .split(",")
  .map(normalizeOrigin);

// Vercel sets this to the project's production domain, so the deployed site always accepts its own origin.
const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
  : [];

export const allowedOrigins = [
  ...new Set([...configured, ...vercelProduction]),
].filter(Boolean);
