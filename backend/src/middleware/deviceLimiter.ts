import rateLimit from "express-rate-limit";

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 60;

export const deviceLimiter = rateLimit({
  windowMs: WINDOW_MS,
  max: MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  message: "Too many requests, slow down",
});
