import rateLimit from "express-rate-limit";

const fifteen_minutes = 15 * 60 * 1000;
const one_hour = 60 * 60 * 1000;

export const loginIpLimiter = rateLimit({
    windowMs: fifteen_minutes,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {message: "Too many login attempts, try again later"},
});

export const loginUsernameLimiter = rateLimit({
    windowMs: fifteen_minutes,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: (req) => typeof req.body?.username !== "string",
    keyGenerator: (req) => req.body.username.trim().toLowerCase(),
    message: {message: "Too many login attempts, for this account try again later"},
});

export const signupLimiter = rateLimit({
    windowMs: one_hour,
    limit: 50,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {message: "Too many accounts created, try again later"},
});

