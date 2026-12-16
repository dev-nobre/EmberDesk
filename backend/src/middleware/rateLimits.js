import { rateLimit, MemoryStore, MINUTE, HOUR } from "express-rate-limit";

const stores = [];

const createLimiter = (options) => {
  const store = new MemoryStore();
  stores.push(store);
  return rateLimit({
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Muitas requisições. Tente novamente mais tarde." },
    store,
    ...options,
  });
};

export const apiLimiter = createLimiter({ windowMs: 15 * MINUTE, limit: 300 });

export const loginLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 10,
  skipSuccessfulRequests: true,
});

export const registerLimiter = createLimiter({ windowMs: HOUR, limit: 10 });

export const clientTokenLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 60,
});

export const resetRateLimits = () =>
  stores.forEach((store) => store.resetAll());
