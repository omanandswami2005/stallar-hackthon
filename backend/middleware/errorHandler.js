export const errorHandler = (err, req, res, next) => {
    console.error('Error:', err)

    // Default error
    let error = {
        message: err.message || 'Internal Server Error',
        status: err.status || 500
    }

    // Supabase errors
    if (err.code) {
        switch (err.code) {
            case '23505': // Unique violation
                error.message = 'Resource already exists'
                error.status = 409
                break
            case '23503': // Foreign key violation
                error.message = 'Referenced resource not found'
                error.status = 400
                break
            case '23502': // Not null violation
                error.message = 'Required field missing'
                error.status = 400
                break
            default:
                error.message = 'Database error occurred'
                error.status = 500
        }
    }

    // Validation errors
    if (err.name === 'ValidationError') {
        error.message = err.details?.[0]?.message || 'Validation failed'
        error.status = 400
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        error.message = 'Invalid token'
        error.status = 401
    }

    if (err.name === 'TokenExpiredError') {
        error.message = 'Token expired'
        error.status = 401
    }

    // Stellar SDK errors
    if (err.name === 'NetworkError') {
        error.message = 'Stellar network error'
        error.status = 503
    }

    // Don't leak error details in production
    const isDevelopment = process.env.NODE_ENV === 'development'

    res.status(error.status).json({
        error: error.message,
        ...(isDevelopment && {
            stack: err.stack,
            details: err
        }),
        timestamp: new Date().toISOString()
    })
}