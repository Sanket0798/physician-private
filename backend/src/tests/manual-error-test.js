const express = require('express');
const { AppError, catchAsync } = require('../utils/errorHandler');
const { HTTP_STATUS, ERROR_CODES } = require('../config/constants');

/**
 * Manual test functions to verify error handling system
 * Run these by temporarily adding routes to your app.js
 */

// Test 1: Basic AppError
const testBasicError = catchAsync(async (req, res, next) => {
  throw new AppError('This is a test error', HTTP_STATUS.BAD_REQUEST, 'TEST_ERROR');
});

// Test 2: Prisma-like error simulation
const testPrismaError = catchAsync(async (req, res, next) => {
  const error = new Error('Unique constraint failed');
  error.code = 'P2002';
  error.meta = { target: ['email'] };
  throw error;
});

// Test 3: JWT error simulation
const testJWTError = catchAsync(async (req, res, next) => {
  const error = new Error('jwt expired');
  error.name = 'TokenExpiredError';
  throw error;
});

// Test 4: Validation error
const testValidationError = catchAsync(async (req, res, next) => {
  const error = new Error('Validation failed');
  error.name = 'ValidationError';
  error.details = [
    { field: 'email', message: 'Email is required' },
    { field: 'password', message: 'Password must be at least 8 characters' }
  ];
  throw error;
});

// Test 5: Unhandled error (should be caught by global handler)
const testUnhandledError = catchAsync(async (req, res, next) => {
  throw new Error('This is an unhandled error');
});

// Test 6: Database connection error simulation
const testDatabaseError = catchAsync(async (req, res, next) => {
  const error = new Error('Can\'t reach database server');
  error.code = 'P1001';
  throw error;
});

module.exports = {
  testBasicError,
  testPrismaError,
  testJWTError,
  testValidationError,
  testUnhandledError,
  testDatabaseError
};

/**
 * To test these functions, temporarily add these routes to your app.js:
 * 
 * const errorTests = require('./tests/manual-error-test');
 * 
 * app.get('/test/basic-error', errorTests.testBasicError);
 * app.get('/test/prisma-error', errorTests.testPrismaError);
 * app.get('/test/jwt-error', errorTests.testJWTError);
 * app.get('/test/validation-error', errorTests.testValidationError);
 * app.get('/test/unhandled-error', errorTests.testUnhandledError);
 * app.get('/test/database-error', errorTests.testDatabaseError);
 * 
 * Then test with curl:
 * curl http://localhost:3000/test/basic-error
 * curl http://localhost:3000/test/prisma-error
 * curl http://localhost:3000/test/jwt-error
 * curl http://localhost:3000/test/validation-error
 * curl http://localhost:3000/test/unhandled-error
 * curl http://localhost:3000/test/database-error
 */