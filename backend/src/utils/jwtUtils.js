const jwt = require('jsonwebtoken');
const { JWT_CONFIG, ERROR_CODES } = require('../config/constants');

/**
 * Generate JWT token for authenticated user
 * @param {Object} payload - User data to include in token
 * @param {string} payload.user_id - User ID
 * @param {string} payload.email - User email
 * @param {string} payload.role - User role
 * @returns {string} - JWT token
 */
const generateToken = (payload) => {
  try {
    const token = jwt.sign(
      {
        user_id: payload.user_id,
        email: payload.email,
        role: payload.role
      },
      JWT_CONFIG.SECRET,
      {
        expiresIn: JWT_CONFIG.EXPIRES_IN,
        issuer: 'medical-survey-system'
      }
    );
    return token;
  } catch (error) {
    throw new Error('Error generating token: ' + error.message);
  }
};

/**
 * Verify and decode JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} - Decoded token payload
 * @throws {Error} - If token is invalid or expired
 */
const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, JWT_CONFIG.SECRET);
    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      const expiredError = new Error('Token has expired');
      expiredError.code = ERROR_CODES.TOKEN_EXPIRED;
      throw expiredError;
    } else if (error.name === 'JsonWebTokenError') {
      const invalidError = new Error('Invalid token');
      invalidError.code = ERROR_CODES.TOKEN_INVALID;
      throw invalidError;
    } else {
      throw new Error('Token verification failed: ' + error.message);
    }
  }
};

/**
 * Extract token from Authorization header
 * @param {string} authHeader - Authorization header value
 * @returns {string|null} - Extracted token or null if not found
 */
const extractTokenFromHeader = (authHeader) => {
  if (!authHeader) {
    return null;
  }
  
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }
  
  return parts[1];
};

module.exports = {
  generateToken,
  verifyToken,
  extractTokenFromHeader
};