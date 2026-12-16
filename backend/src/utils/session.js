import { generateToken } from "./token.js";

export const SESSION_COOKIE = "emberdesk_session";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
});

// Without "remember me" the cookie has no maxAge, so the browser drops it when it closes.
export const startSession = (res, user, remember) => {
  res.cookie(SESSION_COOKIE, generateToken(user, remember), {
    ...cookieOptions(),
    ...(remember ? { maxAge: SEVEN_DAYS_MS } : {}),
  });
};

export const endSession = (res) => {
  res.clearCookie(SESSION_COOKIE, cookieOptions());
};

export const readSessionToken = (req) => {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const [name, ...value] = part.trim().split("=");
    if (name === SESSION_COOKIE) return decodeURIComponent(value.join("="));
  }
  return null;
};
