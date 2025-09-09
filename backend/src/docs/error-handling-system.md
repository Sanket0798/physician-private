# Error Handling System Documentation

## Overview

The Medical Survey System implements a comprehensive error handling system that provides consistent error responses, proper HTTP status codes, and detailed error information for debugging and client consumption.

## Architecture

### Components

1. **AppError Class** - Custom error class for application-specific errors
2. **Global Error Handler** - Centralized error processing middleware
3. **Prisma Error Handler** - Specialized handling for database errors
4. **JWT Error Handler** - Authentication token error processing
5. **Validation Error Handler** - Input validation error processing
6. **Response Helpers** - Utility functions for consistent responses

## Error Response Format

All errors follow a consistent JSON structure:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": {} // Optional additional context
  }
}
```

## Error Types and Codes

### Authentication Errors (401)
- `INVALID_CREDENTIALS` - Wrong email/password combination
- `TOKEN_EXPIRED` - JWT token has expired
- `TOKEN_INVALID` - Malformed or invalid JWT token

### Authorization Errors (403)
- `INSUFFICIENT_PERMISSIONS` - User lacks required permissions

### Validation Errors (400)
- `VALIDATION_ERROR` - Input validation failed
- `REQUIRED_FIELD_MISSING` - Required fields not provided
- `INVALID_FORMAT` - Invalid data format (email, UUID, etc.)

### Database Errors
- `DATABASE_ERROR` - Generic database operation failure (500)
- `DATABASE_CONNECTION_ERROR` - Cannot connect to database (500)
- `DATABASE_TIMEOUT` - Database operation timed out (500)
- `DUPLICATE_ENTRY` - Unique constraint violation (409)
- `RECORD_NOT_FOUND` - Requested record doesn't exist (404)
- `FOREIGN_KEY_VIOLATION` - Referenced record doesn't exist (400)
- `REQUIRED_RELATION_VIOLATION` - Required relation missing (400)
- `VALUE_TOO_LONG` - Input value exceeds column length (400)
- `CONSTRAINT_FAILED` - Database constraint violation (400)

### General Errors
- `INTERNAL_SERVER_ERROR` - Unexpected server error (500)
- `ROUTE_NOT_FOUND` - Endpoint doesn't exist (404)
- `METHOD_NOT_ALLOWED` - HTTP method not supported (405)

## Usage Examples

### Creating Custom Errors

```javascript
const { AppError } = require('../utils/errorHandler');
const { HTTP_STATUS, ERROR_CODES } = require('../config/constants');

// Simple error
throw new AppError('User not found', HTTP_STATUS.NOT_FOUND, ERROR_CODES.USER_NOT_FOUND);

// Error with details
throw new AppError(
  'Validation failed',
  HTTP_STATUS.BAD_REQUEST,
  ERROR_CODES.VALIDATION_ERROR,
  { missingFields: ['email', 'password'] }
);
```

### Using Async Error Handler

```javascript
const { asyncHandler } = require('../middleware/errorHandler');

// Wrap async route handlers
router.get('/users', asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany();
  res.json({ success: true, data: users });
}));
```

### Using Response Helpers

```javascript
const { throwValidationError, throwNotFoundError } = require('../utils/responseHelper');

// Throw validation error
if (!email) {
  throwValidationError([{ field: 'email', message: 'Email is required' }]);
}

// Throw not found error
if (!user) {
  throwNotFoundError('User not found');
}
```

## Prisma Error Mapping

The system automatically maps Prisma error codes to appropriate HTTP status codes and error messages:

| Prisma Code | HTTP Status | Error Code | Description |
|-------------|-------------|------------|-------------|
| P2002 | 409 | DUPLICATE_ENTRY | Unique constraint violation |
| P2025 | 404 | RECORD_NOT_FOUND | Record not found |
| P2003 | 400 | FOREIGN_KEY_VIOLATION | Foreign key constraint failed |
| P2014 | 400 | REQUIRED_RELATION_VIOLATION | Required relation missing |
| P2000 | 400 | VALUE_TOO_LONG | Value too long for column |
| P1001 | 500 | DATABASE_CONNECTION_ERROR | Can't reach database |
| P1002 | 500 | DATABASE_TIMEOUT | Database timeout |

## Middleware Usage

### Required Fields Validation

```javascript
const { validateRequiredFields } = require('../middleware/errorHandler');

router.post('/users', validateRequiredFields(['email', 'name']), createUser);
```

### UUID Validation

```javascript
const { validateUUID } = require('../middleware/errorHandler');

router.get('/users/:id', validateUUID('id'), getUserById);
```

### Email Validation

```javascript
const { validateEmail } = require('../middleware/errorHandler');

router.post('/auth/login', validateEmail(), login);
```

## Development vs Production

### Development Mode
- Includes stack traces in error responses
- Logs detailed error information
- Shows Prisma error codes in details

### Production Mode
- Sanitized error messages
- No stack traces exposed
- Minimal error details for security

## Best Practices

1. **Always use AppError for operational errors**
   ```javascript
   throw new AppError('User not found', 404, 'USER_NOT_FOUND');
   ```

2. **Use asyncHandler for async routes**
   ```javascript
   router.get('/route', asyncHandler(controllerFunction));
   ```

3. **Provide meaningful error messages**
   ```javascript
   throw new AppError('Email already exists', 409, 'DUPLICATE_ENTRY', { field: 'email' });
   ```

4. **Include relevant details for debugging**
   ```javascript
   throw new AppError('Validation failed', 400, 'VALIDATION_ERROR', { missingFields });
   ```

5. **Use appropriate HTTP status codes**
   - 400: Bad Request (validation errors)
   - 401: Unauthorized (authentication required)
   - 403: Forbidden (insufficient permissions)
   - 404: Not Found (resource doesn't exist)
   - 409: Conflict (duplicate entry)
   - 500: Internal Server Error (unexpected errors)

## Testing

The error handling system includes comprehensive tests covering:
- Global error handler functionality
- Prisma error mapping
- JWT error handling
- Validation error processing
- HTTP status code accuracy
- Error response format consistency

Run tests with:
```bash
npm test src/tests/error-handling.test.js
```

## Monitoring and Logging

All errors are logged with the following information:
- Error message and stack trace
- Request URL and HTTP method
- Timestamp
- User context (if available)

This information is essential for debugging and monitoring system health in production environments.