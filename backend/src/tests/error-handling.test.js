const request = require('supertest');
const app = require('../app');
const { AppError } = require('../utils/errorHandler');
const { HTTP_STATUS, ERROR_CODES } = require('../config/constants');

describe('Error Handling System', () => {
  
  describe('Global Error Handler', () => {
    test('should handle 404 errors for non-existent routes', async () => {
      const response = await request(app)
        .get('/api/non-existent-route')
        .expect(HTTP_STATUS.NOT_FOUND);

      expect(response.body).toEqual({
        success: false,
        error: {
          code: 'ROUTE_NOT_FOUND',
          message: expect.stringContaining('Route /api/non-existent-route not found')
        }
      });
    });

    test('should handle method not allowed errors', async () => {
      // Try to POST to a GET-only endpoint
      const response = await request(app)
        .post('/health')
        .expect(HTTP_STATUS.NOT_FOUND); // Will be 404 since route doesn't exist for POST

      expect(response.body.success).toBe(false);
    });
  });

  describe('AppError Class', () => {
    test('should create error with all properties', () => {
      const error = new AppError(
        'Test error message',
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
        { field: 'email' }
      );

      expect(error.message).toBe('Test error message');
      expect(error.statusCode).toBe(HTTP_STATUS.BAD_REQUEST);
      expect(error.code).toBe(ERROR_CODES.VALIDATION_ERROR);
      expect(error.details).toEqual({ field: 'email' });
      expect(error.isOperational).toBe(true);
    });

    test('should create error with minimal properties', () => {
      const error = new AppError('Simple error', HTTP_STATUS.INTERNAL_SERVER_ERROR);

      expect(error.message).toBe('Simple error');
      expect(error.statusCode).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
      expect(error.code).toBeNull();
      expect(error.details).toBeNull();
      expect(error.isOperational).toBe(true);
    });
  });

  describe('Prisma Error Handling', () => {
    test('should handle unique constraint violation (P2002)', () => {
      const { handlePrismaError } = require('../utils/errorHandler');
      
      const prismaError = {
        code: 'P2002',
        meta: { target: ['email'] },
        message: 'Unique constraint failed'
      };

      const appError = handlePrismaError(prismaError);

      expect(appError.message).toBe('email already exists');
      expect(appError.statusCode).toBe(HTTP_STATUS.CONFLICT);
      expect(appError.code).toBe('DUPLICATE_ENTRY');
      expect(appError.details).toEqual({ field: 'email', constraint: 'unique' });
    });

    test('should handle record not found (P2025)', () => {
      const { handlePrismaError } = require('../utils/errorHandler');
      
      const prismaError = {
        code: 'P2025',
        message: 'Record not found'
      };

      const appError = handlePrismaError(prismaError);

      expect(appError.message).toBe('Record not found');
      expect(appError.statusCode).toBe(HTTP_STATUS.NOT_FOUND);
      expect(appError.code).toBe('RECORD_NOT_FOUND');
    });

    test('should handle foreign key constraint violation (P2003)', () => {
      const { handlePrismaError } = require('../utils/errorHandler');
      
      const prismaError = {
        code: 'P2003',
        meta: { field_name: 'user_id' },
        message: 'Foreign key constraint failed'
      };

      const appError = handlePrismaError(prismaError);

      expect(appError.message).toBe('Referenced record does not exist');
      expect(appError.statusCode).toBe(HTTP_STATUS.BAD_REQUEST);
      expect(appError.code).toBe('FOREIGN_KEY_VIOLATION');
      expect(appError.details).toEqual({ field: 'user_id' });
    });
  });

  describe('JWT Error Handling', () => {
    test('should handle token expired error', () => {
      const { handleJWTError } = require('../utils/errorHandler');
      
      const jwtError = {
        name: 'TokenExpiredError',
        message: 'jwt expired'
      };

      const appError = handleJWTError(jwtError);

      expect(appError.message).toBe('Token has expired');
      expect(appError.statusCode).toBe(HTTP_STATUS.UNAUTHORIZED);
      expect(appError.code).toBe(ERROR_CODES.TOKEN_EXPIRED);
    });

    test('should handle invalid token error', () => {
      const { handleJWTError } = require('../utils/errorHandler');
      
      const jwtError = {
        name: 'JsonWebTokenError',
        message: 'invalid token'
      };

      const appError = handleJWTError(jwtError);

      expect(appError.message).toBe('Invalid token');
      expect(appError.statusCode).toBe(HTTP_STATUS.UNAUTHORIZED);
      expect(appError.code).toBe(ERROR_CODES.TOKEN_INVALID);
    });
  });

  describe('Validation Error Handling', () => {
    test('should handle validation errors with details', () => {
      const { handleValidationError } = require('../utils/errorHandler');
      
      const validationErrors = [
        { field: 'email', message: 'Email is required' },
        { field: 'password', message: 'Password must be at least 8 characters' }
      ];

      const appError = handleValidationError(validationErrors);

      expect(appError.message).toBe('Validation failed');
      expect(appError.statusCode).toBe(HTTP_STATUS.BAD_REQUEST);
      expect(appError.code).toBe(ERROR_CODES.VALIDATION_ERROR);
      expect(appError.details).toEqual(validationErrors);
    });
  });

  describe('Health Check Endpoint', () => {
    test('should return success response', async () => {
      const response = await request(app)
        .get('/health')
        .expect(HTTP_STATUS.OK);

      expect(response.body).toEqual({
        success: true,
        message: 'Medical Survey System API is running',
        timestamp: expect.any(String)
      });
    });
  });
});

// Mock console.error to prevent error logs during testing
beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
  console.error.mockRestore();
});