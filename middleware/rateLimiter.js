import rateLimit from "express-rate-limit";

/*
|--------------------------------------------------------------------------
| Public API Rate Limiter
|--------------------------------------------------------------------------
*/

export const publicRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        statusCode: false,
        message: "Too many requests. Please try again later.",
        data: null,
    },
});


/*
|--------------------------------------------------------------------------
| User API Rate Limiter
|--------------------------------------------------------------------------
*/

export const userRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        statusCode: false,
        message: "Too many requests. Please try again later.",
        data: null,
    },
});


/*
|--------------------------------------------------------------------------
| Admin API Rate Limiter
|--------------------------------------------------------------------------
*/

export const adminRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        statusCode: false,
        message: "Too many requests. Please try again later.",
        data: null,
    },
});


/*
|--------------------------------------------------------------------------
| Authentication Rate Limiter
|--------------------------------------------------------------------------
| Login / OTP / Password Reset
|--------------------------------------------------------------------------
*/

export const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        statusCode: false,
        message: "Too many authentication attempts. Please try again later.",
        data: null,
    },
});


/*
|--------------------------------------------------------------------------
| Donation / Contact Rate Limiter
|--------------------------------------------------------------------------
*/

export const sensitiveActionRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        statusCode: false,
        message: "Too many requests. Please try again later.",
        data: null,
    },
});