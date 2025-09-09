# cURL Testing Suite for Medical Survey System

This document contains comprehensive cURL commands for testing all aspects of the Medical Survey System API.

## Prerequisites

1. Ensure the server is running on `http://localhost:3000`
2. Database should be seeded with initial SuperAdmin user
3. Replace `{{token}}` with actual JWT tokens obtained from login responses
4. Replace `{{user_id}}`, `{{physician_id}}`, `{{hospital_id}}` with actual IDs from responses

## Environment Variables

```bash
export BASE_URL="http://localhost:3000"
export CONTENT_TYPE="Content-Type: application/json"
```

## 1. User Registration and Approval Flow

### 1.1 Check Email (Non-existing - Registration Flow)

```bash
curl -X POST "$BASE_URL/auth/checkEmail" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "newuser@example.com"
  }'
```

Expected Response: `{"exists": false}`

### 1.2 Register New User (SalesPerson)

```bash
curl -X POST "$BASE_URL/auth/register" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "newuser@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "1234567890"
  }'
```

Expected Response: User created with pending status

### 1.3 SuperAdmin Login

```bash
curl -X POST "$BASE_URL/auth/login" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "admin@medicalsystem.com",
    "password": "admin123"
  }'
```

Save the token from response for subsequent requests.

### 1.4 Approve Pending User (SuperAdmin only)

```bash
curl -X PUT "$BASE_URL/users/approve" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{superadmin_token}}" \
  -d '{
    "userId": "{{pending_user_id}}",
    "role": "SalesPerson"
  }'
```

### 1.5 Login with Approved User

```bash
curl -X POST "$BASE_URL/auth/login" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "newuser@example.com",
    "password": "{{generated_password}}"
  }'
```

## 2. Authentication and Token Validation Tests

### 2.1 Valid Token Test

```bash
curl -X GET "$BASE_URL/users/all" \
  -H "Authorization: Bearer {{valid_token}}"
```

### 2.2 Invalid Token Test

```bash
curl -X GET "$BASE_URL/users/all" \
  -H "Authorization: Bearer invalid_token_here"
```

Expected Response: 401 Unauthorized

### 2.3 Missing Token Test

```bash
curl -X GET "$BASE_URL/users/all"
```

Expected Response: 401 Unauthorized

### 2.4 Expired Token Test

```bash
curl -X GET "$BASE_URL/users/all" \
  -H "Authorization: Bearer {{expired_token}}"
```

Expected Response: 401 Unauthorized

## 3. CRUD Operation Tests for All Entities

### 3.1 User Management CRUD

#### Get All Users (SuperAdmin only)

```bash
curl -X GET "$BASE_URL/users/all" \
  -H "Authorization: Bearer {{superadmin_token}}"
```

#### Create User (SuperAdmin only)

```bash
curl -X POST "$BASE_URL/users/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{superadmin_token}}" \
  -d '{
    "email": "testuser@example.com",
    "name": "Test User",
    "phone": "9876543210",
    "role": "SalesPerson"
  }'
```

#### Reset Password (SuperAdmin only)

```bash
curl -X PUT "$BASE_URL/users/resetPassword" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{superadmin_token}}" \
  -d '{
    "userId": "{{user_id}}"
  }'
```

### 3.2 Physician Management CRUD

#### Get All Physicians

```bash
curl -X GET "$BASE_URL/physicians/all" \
  -H "Authorization: Bearer {{token}}"
```

#### Create Physician (SuperAdmin - Auto Approved)

```bash
curl -X POST "$BASE_URL/physicians/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{superadmin_token}}" \
  -d '{
    "name": "Dr. John Smith",
    "specialty": "Cardiology",
    "email": "dr.smith@hospital.com",
    "phone": "1234567890"
  }'
```

#### Create Physician (SalesPerson - Needs Approval)

```bash
curl -X POST "$BASE_URL/physicians/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{salesperson_token}}" \
  -d '{
    "name": "Dr. Jane Doe",
    "specialty": "Oncology",
    "email": "dr.doe@hospital.com",
    "phone": "0987654321"
  }'
```

#### Approve Physician (SuperAdmin only)

```bash
curl -X PUT "$BASE_URL/physicians/approve" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{superadmin_token}}" \
  -d '{
    "physicianId": "{{physician_id}}"
  }'
```

### 3.3 Hospital Management CRUD

#### Get All Hospitals

```bash
curl -X GET "$BASE_URL/hospitals/all" \
  -H "Authorization: Bearer {{token}}"
```

#### Create Hospital (SuperAdmin - Auto Approved)

```bash
curl -X POST "$BASE_URL/hospitals/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{superadmin_token}}" \
  -d '{
    "name": "City General Hospital",
    "address": "123 Main Street",
    "city": "New York",
    "state": "NY",
    "pincode": "10001",
    "email": "info@citygeneral.com",
    "phone": "5551234567"
  }'
```

#### Create Hospital (SalesPerson - Needs Approval)

```bash
curl -X POST "$BASE_URL/hospitals/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{salesperson_token}}" \
  -d '{
    "name": "Regional Medical Center",
    "address": "456 Oak Avenue",
    "city": "Boston",
    "state": "MA",
    "pincode": "02101",
    "email": "contact@regional.com",
    "phone": "5559876543"
  }'
```

#### Approve Hospital (SuperAdmin only)

```bash
curl -X PUT "$BASE_URL/hospitals/approve" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{superadmin_token}}" \
  -d '{
    "hospitalId": "{{hospital_id}}"
  }'
```

### 3.4 Survey Form Management CRUD

#### Create Survey Form (SalesPerson only)

```bash
curl -X POST "$BASE_URL/surveyForms/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{salesperson_token}}" \
  -d '{
    "physician_id": "{{physician_id}}",
    "hospital_id": "{{hospital_id}}",
    "no_of_patients_in_month": 150,
    "no_of_bmt_patients": 25,
    "no_of_cml_patients": 30,
    "no_of_aml_patients": 20,
    "no_of_all_patients": 15,
    "no_of_mds_patients": 10,
    "no_of_et_patients": 8,
    "no_of_pv_patients": 12,
    "no_of_mf_patients": 5,
    "percentage_dasatinib_usage": 45.5,
    "percentage_imatinib_usage": 35.2,
    "percentage_nilotinib_usage": 19.3,
    "percentage_bosutinib_usage": 0.0,
    "percentage_ponatinib_usage": 0.0,
    "percentage_asciminib_usage": 0.0,
    "percentage_hydroxyurea_usage": 60.0,
    "percentage_anagrelide_usage": 25.0,
    "percentage_interferon_usage": 15.0,
    "percentage_ruxolitinib_usage": 80.0,
    "percentage_fedratinib_usage": 20.0,
    "percentage_pacritinib_usage": 0.0,
    "percentage_momelotinib_usage": 0.0,
    "percentage_azacitidine_usage": 70.0,
    "percentage_decitabine_usage": 30.0,
    "percentage_venetoclax_usage": 40.0,
    "percentage_ldac_usage": 25.0,
    "percentage_intensive_chemo_usage": 35.0,
    "percentage_other_aml_usage": 0.0,
    "percentage_luspatercept_usage": 50.0,
    "percentage_epo_usage": 30.0,
    "percentage_lenalidomide_usage": 20.0,
    "percentage_other_mds_usage": 0.0,
    "status": "draft"
  }'
```

#### Get All Survey Forms (Role-based access)

```bash
# SalesPerson - sees only their surveys
curl -X GET "$BASE_URL/surveyForms/all" \
  -H "Authorization: Bearer {{salesperson_token}}"

# SuperAdmin - sees all surveys
curl -X GET "$BASE_URL/surveyForms/all" \
  -H "Authorization: Bearer {{superadmin_token}}"
```

#### Get Specific Survey Form

```bash
curl -X GET "$BASE_URL/surveyForms/{{survey_id}}" \
  -H "Authorization: Bearer {{token}}"
```

#### Submit Survey Form (Update status to submitted)

```bash
curl -X PUT "$BASE_URL/surveyForms/{{survey_id}}" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{salesperson_token}}" \
  -d '{
    "status": "submitted"
  }'
```

## 4. Permission Boundary Testing Scripts

### 4.1 SuperAdmin Permission Tests

#### Valid SuperAdmin Actions

```bash
# SuperAdmin can view all users
curl -X GET "$BASE_URL/users/all" \
  -H "Authorization: Bearer {{superadmin_token}}"

# SuperAdmin can create users
curl -X POST "$BASE_URL/users/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{superadmin_token}}" \
  -d '{
    "email": "admin.test@example.com",
    "name": "Admin Test",
    "role": "SalesPerson"
  }'

# SuperAdmin can approve users
curl -X PUT "$BASE_URL/users/approve" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{superadmin_token}}" \
  -d '{
    "userId": "{{user_id}}",
    "role": "SalesPerson"
  }'
```

### 4.2 SalesPerson Permission Tests

#### Valid SalesPerson Actions

```bash
# SalesPerson can view physicians
curl -X GET "$BASE_URL/physicians/all" \
  -H "Authorization: Bearer {{salesperson_token}}"

# SalesPerson can create physicians (needs approval)
curl -X POST "$BASE_URL/physicians/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{salesperson_token}}" \
  -d '{
    "name": "Dr. Test Physician",
    "specialty": "General Medicine"
  }'

# SalesPerson can create survey forms
curl -X POST "$BASE_URL/surveyForms/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{salesperson_token}}" \
  -d '{
    "physician_id": "{{physician_id}}",
    "hospital_id": "{{hospital_id}}",
    "no_of_patients_in_month": 100,
    "status": "draft"
  }'
```

#### Invalid SalesPerson Actions (Should Fail)

```bash
# SalesPerson cannot view all users
curl -X GET "$BASE_URL/users/all" \
  -H "Authorization: Bearer {{salesperson_token}}"
# Expected: 403 Forbidden

# SalesPerson cannot create users
curl -X POST "$BASE_URL/users/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{salesperson_token}}" \
  -d '{
    "email": "test@example.com",
    "name": "Test User"
  }'
# Expected: 403 Forbidden

# SalesPerson cannot approve users
curl -X PUT "$BASE_URL/users/approve" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{salesperson_token}}" \
  -d '{
    "userId": "{{user_id}}",
    "role": "SalesPerson"
  }'
# Expected: 403 Forbidden

# SalesPerson cannot approve physicians
curl -X PUT "$BASE_URL/physicians/approve" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{salesperson_token}}" \
  -d '{
    "physicianId": "{{physician_id}}"
  }'
# Expected: 403 Forbidden

# SalesPerson cannot approve hospitals
curl -X PUT "$BASE_URL/hospitals/approve" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{salesperson_token}}" \
  -d '{
    "hospitalId": "{{hospital_id}}"
  }'
# Expected: 403 Forbidden
```

### 4.3 Resource Access Control Tests

#### Survey Form Access Control

```bash
# SalesPerson can only access their own survey forms
curl -X GET "$BASE_URL/surveyForms/{{other_user_survey_id}}" \
  -H "Authorization: Bearer {{salesperson_token}}"
# Expected: 403 Forbidden or 404 Not Found

# SuperAdmin can access any survey form
curl -X GET "$BASE_URL/surveyForms/{{any_survey_id}}" \
  -H "Authorization: Bearer {{superadmin_token}}"
# Expected: 200 OK
```

## 5. Data Validation Tests

### 5.1 Required Field Validation

```bash
# Missing required fields
curl -X POST "$BASE_URL/physicians/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{token}}" \
  -d '{
    "specialty": "Cardiology"
  }'
# Expected: 400 Bad Request - Missing name
```

### 5.2 Email Format Validation

```bash
# Invalid email format
curl -X POST "$BASE_URL/auth/register" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "invalid-email",
    "firstName": "John",
    "lastName": "Doe"
  }'
# Expected: 400 Bad Request - Invalid email format
```

### 5.3 Percentage Range Validation

```bash
# Invalid percentage (over 100)
curl -X POST "$BASE_URL/surveyForms/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer {{salesperson_token}}" \
  -d '{
    "physician_id": "{{physician_id}}",
    "hospital_id": "{{hospital_id}}",
    "percentage_dasatinib_usage": 150.0
  }'
# Expected: 400 Bad Request - Percentage must be between 0 and 100
```

## 6. Error Handling Tests

### 6.1 Database Constraint Violations

```bash
# Duplicate email registration
curl -X POST "$BASE_URL/auth/register" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "admin@medicalsystem.com",
    "firstName": "Duplicate",
    "lastName": "User"
  }'
# Expected: 400 Bad Request - Email already exists
```

### 6.2 Non-existent Resource Access

```bash
# Access non-existent physician
curl -X GET "$BASE_URL/physicians/non-existent-id" \
  -H "Authorization: Bearer {{token}}"
# Expected: 404 Not Found
```

## 7. Complete Test Workflow Script

Here's a complete bash script that runs through the entire workflow:

```bash
#!/bin/bash

# Complete cURL Test Workflow
BASE_URL="http://localhost:3000"
CONTENT_TYPE="Content-Type: application/json"

echo "=== Medical Survey System cURL Test Suite ==="

# 1. SuperAdmin Login
echo "1. SuperAdmin Login..."
SUPERADMIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "admin@medicalsystem.com",
    "password": "admin123"
  }')

SUPERADMIN_TOKEN=$(echo $SUPERADMIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "SuperAdmin Token: $SUPERADMIN_TOKEN"

# 2. Register New User
echo "2. Registering new user..."
curl -s -X POST "$BASE_URL/auth/register" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "testuser@example.com",
    "firstName": "Test",
    "lastName": "User",
    "phone": "1234567890"
  }'

# 3. Get all users to find pending user
echo "3. Getting all users..."
USERS_RESPONSE=$(curl -s -X GET "$BASE_URL/users/all" \
  -H "Authorization: Bearer $SUPERADMIN_TOKEN")

echo "Users Response: $USERS_RESPONSE"

# Continue with additional test steps...
echo "=== Test Suite Complete ==="
```

## Usage Instructions

1. Start your server: `npm start`
2. Ensure database is seeded with initial data
3. Run individual cURL commands or use the complete workflow script
4. Replace placeholder values ({{token}}, {{user_id}}, etc.) with actual values from responses
5. Check response status codes and content to verify expected behavior

## Expected Response Codes

- 200: Successful GET/PUT requests
- 201: Successful POST requests (resource created)
- 400: Bad Request (validation errors)
- 401: Unauthorized (authentication required)
- 403: Forbidden (insufficient permissions)
- 404: Not Found (resource doesn't exist)
- 500: Internal Server Error