# Hospital Management API - cURL Testing Examples

This document provides cURL commands to test all hospital management endpoints.

## Prerequisites

1. Server running on `http://localhost:3000`
2. Valid JWT tokens for SuperAdmin and SalesPerson users
3. Test users exist in the database

## Authentication Setup

First, get authentication tokens:

### Login as SuperAdmin
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@medicalsystem.com",
    "password": "admin123"
  }'
```

### Login as SalesPerson
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sales@medicalsystem.com",
    "password": "sales123"
  }'
```

**Note:** Save the `token` from the response to use in subsequent requests.

## Hospital Management Endpoints

### 1. Get All Hospitals

#### As SuperAdmin
```bash
curl -X GET http://localhost:3000/api/hospitals/all \
  -H "Authorization: Bearer YOUR_SUPERADMIN_TOKEN"
```

#### As SalesPerson
```bash
curl -X GET http://localhost:3000/api/hospitals/all \
  -H "Authorization: Bearer YOUR_SALESPERSON_TOKEN"
```

#### Expected Response
```json
{
  "success": true,
  "data": [
    {
      "hospital_id": "uuid",
      "name": "Hospital Name",
      "address": "Hospital Address",
      "city": "City",
      "state": "State",
      "pincode": "123456",
      "email": "hospital@example.com",
      "phone": "+91-1234567890",
      "created_by": "user_id",
      "is_custom": false,
      "isActive": true,
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z",
      "creator": {
        "user_id": "uuid",
        "name": "Creator Name",
        "email": "creator@example.com",
        "role": "SuperAdmin"
      }
    }
  ],
  "count": 1
}
```

### 2. Create Hospital

#### As SuperAdmin (Immediate Approval)
```bash
curl -X POST http://localhost:3000/api/hospitals/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPERADMIN_TOKEN" \
  -d '{
    "name": "Apollo Hospital",
    "address": "123 Medical Street, Sector 1",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "email": "apollo@hospital.com",
    "phone": "+91-9876543210"
  }'
```

#### As SalesPerson (Pending Approval)
```bash
curl -X POST http://localhost:3000/api/hospitals/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SALESPERSON_TOKEN" \
  -d '{
    "name": "City Hospital",
    "address": "456 Health Avenue",
    "city": "Delhi",
    "state": "Delhi",
    "pincode": "110001",
    "email": "city@hospital.com",
    "phone": "+91-9876543211"
  }'
```

#### Expected Response (SuperAdmin)
```json
{
  "success": true,
  "message": "Hospital created and approved successfully",
  "data": {
    "hospital_id": "uuid",
    "name": "Apollo Hospital",
    "address": "123 Medical Street, Sector 1",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "email": "apollo@hospital.com",
    "phone": "+91-9876543210",
    "created_by": "user_id",
    "is_custom": false,
    "isActive": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "creator": {
      "user_id": "uuid",
      "name": "Admin Name",
      "email": "admin@medicalsystem.com",
      "role": "SuperAdmin"
    }
  }
}
```

#### Expected Response (SalesPerson)
```json
{
  "success": true,
  "message": "Hospital created successfully. Pending SuperAdmin approval.",
  "data": {
    "hospital_id": "uuid",
    "name": "City Hospital",
    "address": "456 Health Avenue",
    "city": "Delhi",
    "state": "Delhi",
    "pincode": "110001",
    "email": "city@hospital.com",
    "phone": "+91-9876543211",
    "created_by": "user_id",
    "is_custom": true,
    "isActive": false,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "creator": {
      "user_id": "uuid",
      "name": "Sales Person",
      "email": "sales@medicalsystem.com",
      "role": "SalesPerson"
    }
  }
}
```

### 3. Approve Hospital (SuperAdmin Only)

```bash
curl -X PUT http://localhost:3000/api/hospitals/HOSPITAL_ID/approve \
  -H "Authorization: Bearer YOUR_SUPERADMIN_TOKEN"
```

#### Expected Response
```json
{
  "success": true,
  "message": "Hospital approved successfully",
  "data": {
    "hospital_id": "uuid",
    "name": "City Hospital",
    "address": "456 Health Avenue",
    "city": "Delhi",
    "state": "Delhi",
    "pincode": "110001",
    "email": "city@hospital.com",
    "phone": "+91-9876543211",
    "created_by": "user_id",
    "is_custom": true,
    "isActive": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "creator": {
      "user_id": "uuid",
      "name": "Sales Person",
      "email": "sales@medicalsystem.com",
      "role": "SalesPerson"
    }
  }
}
```

## Validation Testing

### Test Required Fields Validation
```bash
curl -X POST http://localhost:3000/api/hospitals/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPERADMIN_TOKEN" \
  -d '{
    "name": "Test Hospital"
  }'
```

**Expected:** 400 Bad Request with validation error

### Test Email Format Validation
```bash
curl -X POST http://localhost:3000/api/hospitals/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPERADMIN_TOKEN" \
  -d '{
    "name": "Test Hospital",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "email": "invalid-email"
  }'
```

**Expected:** 400 Bad Request with email validation error

### Test Pincode Format Validation
```bash
curl -X POST http://localhost:3000/api/hospitals/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPERADMIN_TOKEN" \
  -d '{
    "name": "Test Hospital",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "12345",
    "email": "test@hospital.com"
  }'
```

**Expected:** 400 Bad Request with pincode validation error

### Test Phone Format Validation
```bash
curl -X POST http://localhost:3000/api/hospitals/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPERADMIN_TOKEN" \
  -d '{
    "name": "Test Hospital",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "phone": "invalid-phone"
  }'
```

**Expected:** 400 Bad Request with phone validation error

## Authorization Testing

### Test Unauthorized Access
```bash
curl -X GET http://localhost:3000/api/hospitals/all
```

**Expected:** 401 Unauthorized

### Test SalesPerson Trying to Approve Hospital
```bash
curl -X PUT http://localhost:3000/api/hospitals/HOSPITAL_ID/approve \
  -H "Authorization: Bearer YOUR_SALESPERSON_TOKEN"
```

**Expected:** 403 Forbidden

### Test Invalid Hospital ID Format
```bash
curl -X PUT http://localhost:3000/api/hospitals/invalid-id/approve \
  -H "Authorization: Bearer YOUR_SUPERADMIN_TOKEN"
```

**Expected:** 400 Bad Request with ID format error

### Test Non-existent Hospital
```bash
curl -X PUT http://localhost:3000/api/hospitals/12345678-1234-1234-1234-123456789012/approve \
  -H "Authorization: Bearer YOUR_SUPERADMIN_TOKEN"
```

**Expected:** 404 Not Found

## Complete Test Workflow

1. **Login as SuperAdmin and SalesPerson** to get tokens
2. **Create hospital as SuperAdmin** - should be immediately approved
3. **Create hospital as SalesPerson** - should be pending approval
4. **Get all hospitals** - should show both hospitals with different statuses
5. **Approve the pending hospital as SuperAdmin** - should succeed
6. **Try to approve already approved hospital** - should fail with validation error
7. **Test all validation scenarios** - should return appropriate error messages
8. **Test authorization boundaries** - should enforce role-based access

## Notes

- Replace `YOUR_SUPERADMIN_TOKEN` and `YOUR_SALESPERSON_TOKEN` with actual JWT tokens
- Replace `HOSPITAL_ID` with actual hospital UUID from create responses
- All timestamps are in ISO 8601 format
- Phone numbers support various formats but should be 10-15 digits
- Pincode must be exactly 6 digits for Indian postal codes
- Email validation follows standard email format rules