# Error Handling System - Manual Testing with cURL

This document provides cURL commands to manually test the error handling system.

## Prerequisites

Make sure the server is running on `http://localhost:3000` (or adjust the URLs accordingly).

## Test Cases

### 1. Test 404 Error (Route Not Found)

```bash
curl -X GET http://localhost:3000/api/non-existent-route
```

**Expected Response:**
```json
{
  "success": false,
  "error": {
    "code": "ROUTE_NOT_FOUND",
    "message": "Route /api/non-existent-route not found"
  }
}
```

### 2. Test Method Not Allowed

```bash
curl -X POST http://localhost:3000/health
```

**Expected Response:**
```json
{
  "success": false,
  "error": {
    "code": "ROUTE_NOT_FOUND",
    "message": "Route /health not found"
  }
}
```

### 3. Test Authentication Errors

#### Missing Authorization Header
```bash
curl -X GET http://localhost:3000/api/users
```

**Expected Response:**
```json
{
  "success": false,
  "error": {
    "code": "TOKEN_INVALID",
    "message": "No token provided"
  }
}
```

#### Invalid Token Format
```bash
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer invalid-token"
```

**Expected Response:**
```json
{
  "success": false,
  "error": {
    "code": "TOKEN_INVALID",
    "message": "Invalid token"
  }
}
```

### 4. Test Validation Errors

#### Missing Required Fields
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Expected Response:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": {
      "missingFields": ["email", "password"]
    }
  }
}
```

#### Invalid Email Format
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "invalid-email",
    "password": "password123"
  }'
```

**Expected Response:**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_FORMAT",
    "message": "Invalid email format",
    "details": {
      "field": "email",
      "value": "invalid-email"
    }
  }
}
```

### 5. Test Database Errors

#### Record Not Found
```bash
curl -X GET http://localhost:3000/api/users/00000000-0000-0000-0000-000000000000 \
  -H "Authorization: Bearer YOUR_VALID_TOKEN"
```

**Expected Response:**
```json
{
  "success": false,
  "error": {
    "code": "RECORD_NOT_FOUND",
    "message": "Record not found"
  }
}
```

#### Duplicate Entry (try creating user with existing email)
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_VALID_TOKEN" \
  -d '{
    "name": "Test User",
    "email": "existing@example.com",
    "role": "SalesPerson"
  }'
```

**Expected Response:**
```json
{
  "success": false,
  "error": {
    "code": "DUPLICATE_ENTRY",
    "message": "email already exists",
    "details": {
      "field": "email",
      "constraint": "unique"
    }
  }
}
```

### 6. Test Invalid UUID Format

```bash
curl -X GET http://localhost:3000/api/users/invalid-uuid \
  -H "Authorization: Bearer YOUR_VALID_TOKEN"
```

**Expected Response:**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_FORMAT",
    "message": "Invalid id format. Must be a valid UUID",
    "details": {
      "field": "id",
      "value": "invalid-uuid"
    }
  }
}
```

### 7. Test Health Check (Success Case)

```bash
curl -X GET http://localhost:3000/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Medical Survey System API is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Testing with Different HTTP Methods

### Test OPTIONS Request
```bash
curl -X OPTIONS http://localhost:3000/api/users \
  -H "Origin: http://localhost:3000"
```

### Test HEAD Request
```bash
curl -X HEAD http://localhost:3000/health -I
```

## Error Response Verification Checklist

For each error response, verify:

1. ✅ `success` field is always `false`
2. ✅ `error` object contains `code` and `message`
3. ✅ HTTP status code matches the error type
4. ✅ Error codes follow the defined constants
5. ✅ Messages are human-readable
6. ✅ Details are included when appropriate
7. ✅ No sensitive information is exposed
8. ✅ Response format is consistent

## Common HTTP Status Codes to Test

- **200** - Success (health check)
- **400** - Bad Request (validation errors, invalid format)
- **401** - Unauthorized (missing/invalid token)
- **403** - Forbidden (insufficient permissions)
- **404** - Not Found (route not found, record not found)
- **409** - Conflict (duplicate entry)
- **500** - Internal Server Error (unexpected errors)

## Notes

- Replace `YOUR_VALID_TOKEN` with an actual JWT token from the login endpoint
- Adjust the base URL if your server runs on a different port
- Some tests require existing data in the database
- Error messages may vary slightly based on the specific implementation