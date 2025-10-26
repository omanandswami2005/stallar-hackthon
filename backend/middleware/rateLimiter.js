import rateLimit from 'express-rate-limit'

// General API rate limiter
export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
        error: 'Too many requests from this IP, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false
})

// Auth endpoints rate limiter (more restrictive)
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limit each IP to 5 requests per windowMs
    message: {
        error: 'Too many authentication attempts, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false
})

// Quiz submission rate limiter
export const quizLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 3, // limit each IP to 3 quiz submissions per minute
    message: {
        error: 'Too many quiz submissions, please wait before trying again.'
    },
    standardHeaders: true,
    legacyHeaders: false
})

// Payment endpoints rate limiter
export const paymentLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // limit each IP to 10 payment requests per minute
    message: {
        error: 'Too many payment requests, please wait before trying again.'
    },
    standardHeaders: true,
    legacyHeaders: false
})