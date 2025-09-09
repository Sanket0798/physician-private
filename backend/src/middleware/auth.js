const { verifyToken, extractTokenFromHeader } = require('../utils/jwtUtils');
const { HTTP_STATUS, ERROR_CODES } = require('../config/constants');

/**
 * Authentication middleware to verify JWT tokens
 * Adds user information to req.user if token is valid
 */
const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);
    
    if (!token) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.TOKEN_INVALID,
          message: 'Access token is required'
        }
      });
    }
    
    const decoded = verifyToken(token);
    
    // Add user information to request object
    req.user = {
      user_id: decoded.user_id,
      email: decoded.email,
      role: decoded.role
    };
    
    next();
  } catch (error) {
    let statusCode = HTTP_STATUS.UNAUTHORIZED;
    let errorCode = ERROR_CODES.TOKEN_INVALID;
    let message = 'Invalid token';
    
    if (error.code === ERROR_CODES.TOKEN_EXPIRED) {
      errorCode = ERROR_CODES.TOKEN_EXPIRED;
      message = 'Token has expired';
    } else if (error.code === ERROR_CODES.TOKEN_INVALID) {
      errorCode = ERROR_CODES.TOKEN_INVALID;
      message = 'Invalid token';
    }
    
    return res.status(statusCode).json({
      success: false,
      error: {
        code: errorCode,
        message: message
      }
    });
  }
};

/**
 * Optional authentication middleware
 * Adds user information to req.user if token is present and valid
 * Does not block request if token is missing or invalid
 */
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);
    
    if (token) {
      const decoded = verifyToken(token);
      req.user = {
        user_id: decoded.user_id,
        email: decoded.email,
        role: decoded.role
      };
    }
    
    next();
  } catch (error) {
    // For optional auth, we don't block the request on token errors
    next();
  }
};

module.exports = {
  authenticateToken,
  optionalAuth
};