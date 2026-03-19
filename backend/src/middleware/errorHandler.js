/**
 * Global Error Handling Middleware
 * Handles Mongoose errors, JWT errors, validation errors, and generic errors
 */
const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
    let errors = [];

    // Log error in development
    if (process.env.NODE_ENV === 'development') {
        console.error('❌ ERROR:', err);
    }

    // Mongoose Validation Error
    if (err.name === 'ValidationError') {
        statusCode = 400;
        errors = Object.values(err.errors).map((e) => ({
            field: e.path,
            message: e.message,
        }));
        message = 'Validation Error';
    }

    // Mongoose Duplicate Key Error (unique constraint)
    if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyValue)[0];
        const value = err.keyValue[field];
        message = `Duplicate field: '${field}' with value '${value}' already exists.`;
    }

    // Mongoose Cast Error (invalid ObjectId)
    if (err.name === 'CastError') {
        statusCode = 400;
        message = `Invalid value for field '${err.path}': '${err.value}'`;
    }

    // JWT Errors (already handled in auth middleware, but just in case)
    if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid authentication token.';
    }

    if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Authentication token has expired.';
    }

    res.status(statusCode).json({
        success: false,
        message,
        ...(errors.length > 0 && { errors }),
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};

module.exports = errorHandler;
