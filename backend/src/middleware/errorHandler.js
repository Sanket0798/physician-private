const { catchAsync, AppError } = require('../utils/errorHandler');
const { HTTP_STATUS, ERROR_CODES } = require('../config/constants');

/**
 * Middleware to handle async route errors
 * Usage: router.get('/route', asyncHandler(controllerFunction))
 */
const asyncHandler = catchAsync;

/**
 * Middleware to handle method not allowed errors
 * @param {Array} allowedMethods - Array of allowed HTTP methods
 * @returns {Function} - Express middleware function
 */
const methodNotAllowed = (allowedMethods = []) => {
  return (req, res, next) => {
    const error = new AppError(
      `Method ${req.method} not allowed on ${req.path}. Allowed methods: ${allowedMethods.join(', ')}`,
      HTTP_STATUS.METHOD_NOT_ALLOWED,
      ERROR_CODES.METHOD_NOT_ALLOWED,
      { allowedMethods }
    );
    next(error);
  };
};

/**
 * Middleware to validate required fields in request body
 * @param {Array} requiredFields - Array of required field names
 * @returns {Function} - Express middleware function
 */
const validateRequiredFields = (requiredFields = []) => {
  return (req, res, next) => {
    const missingFields = [];
    
    requiredFields.forEach(field => {
      if (!req.body[field] && req.body[field] !== 0 && req.body[field] !== false) {
        missingFields.push(field);
      }
    });
    
    if (missingFields.length > 0) {
      const error = new AppError(
        'Required fields are missing',
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.REQUIRED_FIELD_MISSING,
        { missingFields }
      );
      return next(error);
    }
    
    next();
  };
};

/**
 * Middleware to validate UUID format
 * @param {string} paramName - Name of the parameter to validate
 * @returns {Function} - Express middleware function
 */
const validateUUID = (paramName = 'id') => {
  return (req, res, next) => {
    const uuid = req.params[paramName];
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    
    if (!uuid || !uuidRegex.test(uuid)) {
      const error = new AppError(
        `Invalid ${paramName} format. Must be a valid UUID`,
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.INVALID_FORMAT,
        { field: paramName, value: uuid }
      );
      return next(error);
    }
    
    next();
  };
};

/**
 * Middleware to validate email format
 * @param {string} fieldName - Name of the field to validate (default: 'email')
 * @returns {Function} - Express middleware function
 */
const validateEmail = (fieldName = 'email') => {
  return (req, res, next) => {
    const email = req.body[fieldName] || req.query[fieldName];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (email && !emailRegex.test(email)) {
      const error = new AppError(
        `Invalid ${fieldName} format`,
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.INVALID_FORMAT,
        { field: fieldName, value: email }
      );
      return next(error);
    }
    
    next();
  };
};

/**
 * Middleware to handle rate limiting errors
 * @param {Object} options - Rate limiting options
 * @returns {Function} - Express middleware function
 */
const rateLimitHandler = (options = {}) => {
  return (req, res, next) => {
    // This would integrate with a rate limiting library like express-rate-limit
    // For now, it's a placeholder for future implementation
    next();
  };
};

module.exports = {
  asyncHandler,
  methodNotAllowed,
  validateRequiredFields,
  validateUUID,
  validateEmail,
  rateLimitHandler
};