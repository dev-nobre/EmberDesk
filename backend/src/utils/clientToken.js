import crypto from "node:crypto";

// The token has 256 bits of randomness, so a fast SHA-256 hash is enough (no need for bcrypt) and allows lookup by hash.
export const hashClientToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const generateClientToken = () => {
  const token = crypto.randomBytes(32).toString("hex");
  return { token, hash: hashClientToken(token) };
};
