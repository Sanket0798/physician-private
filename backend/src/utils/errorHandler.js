const { HTTP_STATUS, ERROR_CODES } = require('../config/constants');

/**
 * Custom error class for application-specific errors
 */
class AppError extends Error {
  constructor(message, statusCode, code = null, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Handle Prisma database errors
 * @param {Error} error - Prisma error object
 * @returns {AppError} - Formatted application error
 */
const handlePrismaError = (error) => {
  let message = 'Database operation failed';
  let statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let code = ERROR_CODES.DATABASE_ERROR;
  let details = null;

  // Prisma error codes mapping
  switch (error.code) {
    case 'P2002':
      // Unique constraint violation
      const field = error.meta?.target?.[0] || 'field';
      message = `${field} already exists`;
      statusCode = HTTP_STATUS.CONFLICT;
      code = 'DUPLICATE_ENTRY';
      details = { field, constraint: 'unique' };
      break;

    case 'P2025':
      // Record not found
      message = 'Record not found';
      statusCode = HTTP_STATUS.NOT_FOUND;
      code = 'RECORD_NOT_FOUND';
      break;

    case 'P2003':
      // Foreign key constraint violation
      message = 'Referenced record does not exist';
      statusCode = HTTP_STATUS.BAD_REQUEST;
      code = 'FOREIGN_KEY_VIOLATION';
      details = { field: error.meta?.field_name };
      break;

    case 'P2014':
      // Required relation violation
      message = 'Required relation is missing';
      statusCode = HTTP_STATUS.BAD_REQUEST;
      code = 'REQUIRED_RELATION_VIOLATION';
      break;

    case 'P2000':
      // Value too long for column
      message = 'Input value is too long';
      statusCode = HTTP_STATUS.BAD_REQUEST;
      code = 'VALUE_TOO_LONG';
      details = { field: error.meta?.column_name };
      break;

    case 'P2001':
      // Record does not exist
      message = 'The record you are looking for does not exist';
      statusCode = HTTP_STATUS.NOT_FOUND;
      code = 'RECORD_NOT_FOUND';
      break;

    case 'P2004':
      // Constraint failed
      message = 'Database constraint failed';
      statusCode = HTTP_STATUS.BAD_REQUEST;
      code = 'CONSTRAINT_FAILED';
      break;

    case 'P1001':
      // Can't reach database server
      message = 'Database connection failed';
      statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
      code = 'DATABASE_CONNECTION_ERROR';
      break;

    case 'P1002':
      // Database server timeout
      message = 'Database operation timed out';
      statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
      code = 'DATABASE_TIMEOUT';
      break;

    default:
      // Generic database error
      message = 'Database operation failed';
      statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
      code = ERROR_CODES.DATABASE_ERROR;
      details = process.env.NODE_ENV === 'development' ? { prismaCode: error.code } : null;
  }

  return new AppError(message, statusCode, code, details);
};

/**
 * Handle JWT errors
 * @param {Error} error - JWT error object
 * @returns {AppError} - Formatted application error
 */
const handleJWTError = (error) => {
  let message = 'Authentication failed';
  let code = ERROR_CODES.TOKEN_INVALID;

  if (error.name === 'TokenExpiredError') {
    message = 'Token has expired';
    code = ERROR_CODES.TOKEN_EXPIRED;
  } else if (error.name === 'JsonWebTokenError') {
    message = 'Invalid token';
    code = ERROR_CODES.TOKEN_INVALID;
  } else if (error.name === 'NotBeforeError') {
    message = 'Token not active yet';
    code = ERROR_CODES.TOKEN_INVALID;
  }

  return new AppError(message, HTTP_STATUS.UNAUTHORIZED, code);
};

/**
 * Handle validation errors
 * @param {Array|Object} validationErrors - Validation error details
 * @returns {AppError} - Formatted application error
 */
const handleValidationError = (validationErrors) => {
  const message = 'Validation failed';
  return new AppError(
    message,
    HTTP_STATUS.BAD_REQUEST,
    ERROR_CODES.VALIDATION_ERROR,
    validationErrors
  );
};

/**
 * Global error handling middleware
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const globalErrorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for debugging
  console.error('Error Details:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Handle different types of errors
  if (err.code && err.code.startsWith('P')) {
    // Prisma error
    error = handlePrismaError(err);
  } else if (err.name && ['JsonWebTokenError', 'TokenExpiredError', 'NotBeforeError'].includes(err.name)) {
    // JWT error
    error = handleJWTError(err);
  } else if (err.name === 'ValidationError') {
    // Validation error
    error = handleValidationError(err.details);
  } else if (!err.isOperational) {
    // Programming or unknown error
    error = new AppError(
      'Something went wrong',
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      'INTERNAL_SERVER_ERROR'
    );
  }

  // Send error response
  const response = {
    success: false,
    error: {
      code: error.code || 'INTERNAL_SERVER_ERROR',
      message: error.message || 'An unexpected error occurred'
    }
  };

  // Add details in development mode or if explicitly provided
  if (error.details || (process.env.NODE_ENV === 'development' && error.stack)) {
    response.error.details = error.details || { stack: error.stack };
  }

  res.status(error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
};

/**
 * Catch async errors and pass to error handler
 * @param {Function} fn - Async function to wrap
 * @returns {Function} - Wrapped function
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Handle 404 errors for undefined routes
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const handleNotFound = (req, res, next) => {
  const error = new AppError(
    `Route ${req.originalUrl} not found`,
    HTTP_STATUS.NOT_FOUND,
    'ROUTE_NOT_FOUND'
  );
  next(error);
};

module.exports = {
  AppError,
  handlePrismaError,
  handleJWTError,
  handleValidationError,
  globalErrorHandler,
  catchAsync,
  handleNotFound
};