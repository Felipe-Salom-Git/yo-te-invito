import rateLimit from 'express-rate-limit';

const isDevelopment = process.env.NODE_ENV === 'development';

// More permissive limits for development
const WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'); // 15 minutes
const MAX_REQUESTS = parseInt(
    process.env.RATE_LIMIT_MAX_REQUESTS || (isDevelopment ? '1000' : '100')
);

export const generalLimiter = rateLimit({
    windowMs: WINDOW_MS,
    max: MAX_REQUESTS,
    message: 'Too many requests from this IP, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
    // Skip rate limiting in development if explicitly disabled
    skip: (req) => isDevelopment && process.env.DISABLE_RATE_LIMIT === 'true',
});

export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: isDevelopment ? 50 : 5, // More attempts in dev
    message: 'Too many login attempts, please try again later',
    skipSuccessfulRequests: true,
    skip: (req) => isDevelopment && process.env.DISABLE_RATE_LIMIT === 'true',
});

export const scannerLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 30, // 30 scans per minute
    message: 'Too many scan attempts, please slow down',
});
