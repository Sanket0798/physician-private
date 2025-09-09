# Authentication API cURL Examples

This document provides cURL examples for testing the authentication endpoints.

## Prerequisites

Make sure the server is running on `http://localhost:3000` (or adjust the URL accordingly).

## 1. Check Email Existence

Check if an email exists in the system:

```bash
# Check non-existing email
curl -X GET "http://localhost:3000/api/auth/checkEmail?email=nonexistent@example.com"

# Expected response:
# {
#   "success": true,
#   "data": {
#     "exists": false,
#     "isActive": false
#   }
# }
```

## 2. User Registration

Register a new user (creates inactive account pending approval):

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "password": "securepassword123"
  }'

# Expected response:
# {
#   "success": true,
#   "data": {
#     "user": {
#       "user_id": "uuid-here",
#       "email": "newuser@example.com",
#       "name": "John Doe",
#       "role": "SalesPerson",
#       "isActive": false,
#       "created_at": "2025-08-08T07:21:09.902Z"
#     },
#     "message": "Registration successful. Please wait for admin approval."
#   }
# }
```

## 3. User Login

Login with email and password (only works for active users):

```bash
# Login attempt with inactive account (will fail)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "securepassword123"
  }'

# Expected response (401):
# {
#   "success": false,
#   "error": {
#     "code": "INVALID_CREDENTIALS",
#     "message": "Account is not active. Please wait for approval."
#   }
# }
```

## 4. Error Handling Examples

### Invalid Email Format

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "invalid-email",
    "firstName": "Test",
    "lastName": "User",
    "password": "password123"
  }'

# Expected response (400):
# {
#   "success": false,
#   "error": {
#     "code": "VALIDATION_ERROR",
#     "message": "Invalid email format"
#   }
# }
```

### Missing Required Fields

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "incomplete@example.com"
  }'

# Expected response (400):
# {
#   "success": false,
#   "error": {
#     "code": "VALIDATION_ERROR",
#     "message": "Email, first name, last name, and password are required"
#   }
# }
```

### Short Password

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "shortpass@example.com",
    "firstName": "Test",
    "lastName": "User",
    "password": "123"
  }'

# Expected response (400):
# {
#   "success": false,
#   "error": {
#     "code": "VALIDATION_ERROR",
#     "message": "Password must be at least 6 characters long"
#   }
# }
```

### Duplicate Email Registration

```bash
# Try to register with an email that already exists
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "firstName": "Another",
    "lastName": "User",
    "password": "password123"
  }'

# Expected response (409):
# {
#   "success": false,
#   "error": {
#     "code": "EMAIL_EXISTS",
#     "message": "User with this email already exists"
#   }
# }
```

### Invalid Login Credentials

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "nonexistent@example.com",
    "password": "wrongpassword"
  }'

# Expected response (401):
# {
#   "success": false,
#   "error": {
#     "code": "INVALID_CREDENTIALS",
#     "message": "Invalid email or password"
#   }
# }
```

## Notes

1. All endpoints return JSON responses with a consistent structure
2. Successful responses have `"success": true` and data in the `data` field
3. Error responses have `"success": false` and error details in the `error` field
4. New user registrations create inactive accounts that require SuperAdmin approval
5. Only active users can successfully log in and receive JWT tokens
6. JWT tokens should be used in the `Authorization: Bearer <token>` header for protected endpoints