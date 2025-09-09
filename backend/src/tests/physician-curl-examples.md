# Physician Management API - cURL Examples

This document provides cURL examples for testing the physician management endpoints.

## Prerequisites

1. Start the server: `npm start`
2. Have valid JWT tokens for SuperAdmin and SalesPerson users
3. Replace `{TOKEN}` with actual JWT tokens in the examples below

## Authentication Setup

First, you'll need to get JWT tokens. Here are examples for creating test users and logging in:

```bash
# Create and login as SuperAdmin (you'll need to create this user first)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@test.com",
    "password": "testpassword123"
  }'

# Create and login as SalesPerson
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "salesperson@test.com", 
    "password": "testpassword123"
  }'
```

## Physician Management Endpoints

### 1. Get All Physicians

**SuperAdmin or SalesPerson can access:**

```bash
curl -X GET http://localhost:3000/api/physicians/all \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json"
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "physician_id": "uuid",
      "name": "Dr. John Smith",
      "specialty": "Cardiology",
      "email": "john.smith@example.com",
      "phone": "+1234567890",
      "created_by": "user_id",
      "is_custom": false,
      "isActive": true,
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z",
      "creator": {
        "user_id": "uuid",
        "name": "Admin User",
        "email": "admin@test.com",
        "role": "SuperAdmin"
      }
    }
  ],
  "count": 1
}
```

### 2. Create Physician (SuperAdmin)

**SuperAdmin creates physician (auto-approved):**

```bash
curl -X POST http://localhost:3000/api/physicians/create \
  -H "Authorization: Bearer {SUPERADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. John Smith",
    "specialty": "Cardiology",
    "email": "john.smith@example.com",
    "phone": "+1234567890"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Physician created and approved successfully",
  "data": {
    "physician_id": "uuid",
    "name": "Dr. John Smith",
    "specialty": "Cardiology",
    "email": "john.smith@example.com",
    "phone": "+1234567890",
    "created_by": "user_id",
    "is_custom": false,
    "isActive": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "creator": {
      "user_id": "uuid",
      "name": "Super Admin",
      "email": "superadmin@test.com",
      "role": "SuperAdmin"
    }
  }
}
```

### 3. Create Physician (SalesPerson)

**SalesPerson creates physician (needs approval):**

```bash
curl -X POST http://localhost:3000/api/physicians/create \
  -H "Authorization: Bearer {SALESPERSON_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Jane Doe",
    "specialty": "Neurology",
    "email": "jane.doe@example.com",
    "phone": "+0987654321"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Physician created successfully. Pending SuperAdmin approval.",
  "data": {
    "physician_id": "uuid",
    "name": "Dr. Jane Doe",
    "specialty": "Neurology",
    "email": "jane.doe@example.com",
    "phone": "+0987654321",
    "created_by": "user_id",
    "is_custom": true,
    "isActive": false,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "creator": {
      "user_id": "uuid",
      "name": "Sales Person",
      "email": "salesperson@test.com",
      "role": "SalesPerson"
    }
  }
}
```

### 4. Approve Physician (SuperAdmin Only)

**SuperAdmin approves a pending physician:**

```bash
curl -X PUT http://localhost:3000/api/physicians/{PHYSICIAN_ID}/approve \
  -H "Authorization: Bearer {SUPERADMIN_TOKEN}" \
  -H "Content-Type: application/json"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Physician approved successfully",
  "data": {
    "physician_id": "uuid",
    "name": "Dr. Jane Doe",
    "specialty": "Neurology",
    "email": "jane.doe@example.com",
    "phone": "+0987654321",
    "created_by": "user_id",
    "is_custom": true,
    "isActive": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "creator": {
      "user_id": "uuid",
      "name": "Sales Person",
      "email": "salesperson@test.com",
      "role": "SalesPerson"
    }
  }
}
```

## Error Cases

### 1. Missing Required Fields

```bash
curl -X POST http://localhost:3000/api/physicians/create \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Test"
  }'
```

**Expected Response (400):**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Name and specialty are required fields"
  }
}
```

### 2. Invalid Email Format

```bash
curl -X POST http://localhost:3000/api/physicians/create \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Test",
    "specialty": "Test Specialty",
    "email": "invalid-email"
  }'
```

**Expected Response (400):**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid email format"
  }
}
```

### 3. Duplicate Email

```bash
curl -X POST http://localhost:3000/api/physicians/create \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Duplicate",
    "specialty": "Test Specialty",
    "email": "existing@example.com"
  }'
```

**Expected Response (409):**
```json
{
  "success": false,
  "error": {
    "code": "EMAIL_EXISTS",
    "message": "Physician with this email already exists"
  }
}
```

### 4. Unauthorized Access

**SalesPerson trying to approve:**

```bash
curl -X PUT http://localhost:3000/api/physicians/{PHYSICIAN_ID}/approve \
  -H "Authorization: Bearer {SALESPERSON_TOKEN}" \
  -H "Content-Type: application/json"
```

**Expected Response (403):**
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_PERMISSIONS",
    "message": "Insufficient permissions to access this resource"
  }
}
```

### 5. Invalid Physician ID

```bash
curl -X PUT http://localhost:3000/api/physicians/invalid-id/approve \
  -H "Authorization: Bearer {SUPERADMIN_TOKEN}" \
  -H "Content-Type: application/json"
```

**Expected Response (400):**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid physician ID format"
  }
}
```

### 6. Physician Not Found

```bash
curl -X PUT http://localhost:3000/api/physicians/00000000-0000-0000-0000-000000000000/approve \
  -H "Authorization: Bearer {SUPERADMIN_TOKEN}" \
  -H "Content-Type: application/json"
```

**Expected Response (404):**
```json
{
  "success": false,
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "Physician not found"
  }
}
```

## Testing Workflow

1. **Setup**: Create SuperAdmin and SalesPerson users, get their tokens
2. **Create physicians**: Test both SuperAdmin (auto-approved) and SalesPerson (needs approval) creation
3. **List physicians**: Verify both users can see all physicians
4. **Approve physician**: SuperAdmin approves the SalesPerson-created physician
5. **Test validations**: Try invalid data to test error handling
6. **Test authorization**: Verify SalesPerson cannot approve physicians