const { HTTP_STATUS, ERROR_CODES } = require('../config/constants');
const { AppError } = require('./errorHandler');

/**
 * Send success response
 * @param {Object} res - Express response object
 * @param {*} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code
 */
const sendSuccess = (res, data = null, message = 'Success', statusCode = HTTP_STATUS.OK) => {
  const response = {
    success: true,
    message,
    data
  };
  
  return res.status(statusCode).json(response);
};

/**
 * Send error response (deprecated - use AppError with next() instead)
 * @param {Object} res - Express response object
 * @param {string} code - Error code
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code
 * @param {*} details - Additional error details
 */
const sendError = (res, code, message, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, details = null) => {
  const response = {
    success: false,
    error: {
      code,
      message
    }
  };
  
  if (details) {
    response.error.details = details;
  }
  
  return res.status(statusCode).json(response);
};

/**
 * Send validation error response (deprecated - use AppError with next() instead)
 * @param {Object} res - Express response object
 * @param {Array|Object} errors - Validation errors
 */
const sendValidationError = (res, errors) => {
  return sendError(
    res,
    ERROR_CODES.VALIDATION_ERROR,
    'Validation failed',
    HTTP_STATUS.BAD_REQUEST,
    errors
  );
};

/**
 * Create and throw validation error
 * @param {Array|Object} errors - Validation errors
 * @throws {AppError} - Validation error
 */
const throwValidationError = (errors) => {
  throw new AppError(
    'Validation failed',
    HTTP_STATUS.BAD_REQUEST,
    ERROR_CODES.VALIDATION_ERROR,
    errors
  );
};

/**
 * Create and throw authentication error
 * @param {string} message - Error message
 * @param {string} code - Error code
 * @throws {AppError} - Authentication error
 */
const throwAuthError = (message = 'Authentication failed', code = ERROR_CODES.INVALID_CREDENTIALS) => {
  throw new AppError(message, HTTP_STATUS.UNAUTHORIZED, code);
};

/**
 * Create and throw authorization error
 * @param {string} message - Error message
 * @throws {AppError} - Authorization error
 */
const throwAuthorizationError = (message = 'Insufficient permissions') => {
  throw new AppError(message, HTTP_STATUS.FORBIDDEN, ERROR_CODES.INSUFFICIENT_PERMISSIONS);
};

/**
 * Create and throw not found error
 * @param {string} message - Error message
 * @throws {AppError} - Not found error
 */
const throwNotFoundError = (message = 'Resource not found') => {
  throw new AppError(message, HTTP_STATUS.NOT_FOUND, ERROR_CODES.RECORD_NOT_FOUND);
};

module.exports = {
  sendSuccess,
  sendError, // Deprecated
  sendValidationError, // Deprecated
  throwValidationError,
  throwAuthError,
  throwAuthorizationError,
  throwNotFoundError
};