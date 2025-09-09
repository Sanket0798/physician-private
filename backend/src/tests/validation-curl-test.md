# Validation Testing with cURL

This document contains cURL commands to test the comprehensive input validation middleware.

## Prerequisites

1. Start the server: `npm start`
2. Ensure you have valid tokens for testing (use the generate-test-token.js script)

## Authentication Validation Tests

### 1. Test checkEmail with invalid email format

```bash
curl -X GET "http://localhost:3000/auth/checkEmail?email=invalid-email" \
  -H "Content-Type: application/json"
```

Expected: 400 Bad Request with validation error

### 2. Test checkEmail with missing email

```bash
curl -X GET "http://localhost:3000/auth/checkEmail" \
  -H "Content-Type: application/json"
```

Expected: 400 Bad Request with validation error

### 3. Test login with invalid data

```bash
curl -X POST "http://localhost:3000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "invalid-email",
    "password": "123"
  }'
```

Expected: 400 Bad Request with multiple validation errors

### 4. Test registration with missing fields

```bash
curl -X POST "http://localhost:3000/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

Expected: 400 Bad Request with validation errors for missing fields

## User Management Validation Tests

### 5. Test user creation with invalid data (requires SuperAdmin token)

```bash
curl -X POST "http://localhost:3000/users/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -d '{
    "email": "invalid-email",
    "name": "",
    "role": "InvalidRole",
    "password": "123",
    "phone": "invalid-phone"
  }'
```

Expected: 400 Bad Request with multiple validation errors

### 6. Test user approval with invalid UUID

```bash
curl -X POST "http://localhost:3000/users/approve" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -d '{
    "user_id": "invalid-uuid"
  }'
```

Expected: 400 Bad Request with UUID validation error

## Physician Management Validation Tests

### 7. Test physician creation with invalid data

```bash
curl -X POST "http://localhost:3000/physicians/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -d '{
    "name": "",
    "specialty": "",
    "email": "invalid-email",
    "phone": "invalid-phone"
  }'
```

Expected: 400 Bad Request with multiple validation errors

### 8. Test physician approval with invalid UUID

```bash
curl -X PUT "http://localhost:3000/physicians/invalid-uuid/approve" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN"
```

Expected: 400 Bad Request with UUID validation error

## Hospital Management Validation Tests

### 9. Test hospital creation with invalid data

```bash
curl -X POST "http://localhost:3000/hospitals/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -d '{
    "name": "",
    "city": "",
    "state": "",
    "pincode": "12345",
    "email": "invalid-email",
    "phone": "invalid-phone"
  }'
```

Expected: 400 Bad Request with multiple validation errors

### 10. Test hospital approval with invalid UUID

```bash
curl -X PUT "http://localhost:3000/hospitals/invalid-uuid/approve" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN"
```

Expected: 400 Bad Request with UUID validation error

## Survey Form Validation Tests

### 11. Test survey form creation with missing required fields

```bash
curl -X POST "http://localhost:3000/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SALES_PERSON_TOKEN" \
  -d '{
    "no_of_patients_in_month": 10
  }'
```

Expected: 400 Bad Request with validation errors for missing required fields

### 12. Test survey form creation with invalid UUIDs

```bash
curl -X POST "http://localhost:3000/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SALES_PERSON_TOKEN" \
  -d '{
    "form_id": "TEST-001",
    "physician_id": "invalid-uuid",
    "hospital_id": "invalid-uuid",
    "no_of_patients_in_month": 10
  }'
```

Expected: 400 Bad Request with UUID validation errors

### 13. Test survey form creation with invalid percentage values

```bash
curl -X POST "http://localhost:3000/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SALES_PERSON_TOKEN" \
  -d '{
    "form_id": "TEST-001",
    "physician_id": "123e4567-e89b-12d3-a456-426614174000",
    "hospital_id": "123e4567-e89b-12d3-a456-426614174001",
    "no_of_patients_in_month": 10,
    "percentage_of_patients_getting_inj_cyclosporine": 150,
    "percentage_of_patients_getting_tab_cyclosporine": -10,
    "percentage_of_patients_getting_mmf": "invalid"
  }'
```

Expected: 400 Bad Request with percentage validation errors

### 14. Test survey form creation with invalid count values

```bash
curl -X POST "http://localhost:3000/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SALES_PERSON_TOKEN" \
  -d '{
    "form_id": "TEST-001",
    "physician_id": "123e4567-e89b-12d3-a456-426614174000",
    "hospital_id": "123e4567-e89b-12d3-a456-426614174001",
    "no_of_patients_in_month": -5,
    "no_of_bmt_patients": 10.5,
    "no_of_allo_patients": "invalid"
  }'
```

Expected: 400 Bad Request with count validation errors

### 15. Test survey form creation with invalid status

```bash
curl -X POST "http://localhost:3000/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SALES_PERSON_TOKEN" \
  -d '{
    "form_id": "TEST-001",
    "physician_id": "123e4567-e89b-12d3-a456-426614174000",
    "hospital_id": "123e4567-e89b-12d3-a456-426614174001",
    "no_of_patients_in_month": 10,
    "status": "invalid-status"
  }'
```

Expected: 400 Bad Request with status validation error

### 16. Test survey form creation with invalid time values

```bash
curl -X POST "http://localhost:3000/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SALES_PERSON_TOKEN" \
  -d '{
    "form_id": "TEST-001",
    "physician_id": "123e4567-e89b-12d3-a456-426614174000",
    "hospital_id": "123e4567-e89b-12d3-a456-426614174001",
    "no_of_patients_in_month": 10,
    "average_time_to_engraftment_neutrophil": -5,
    "average_time_to_engraftment_platelet": "invalid"
  }'
```

Expected: 400 Bad Request with time validation errors

## Survey Form Completeness Validation Tests

### 17. Test submitted form without patient count

```bash
curl -X POST "http://localhost:3000/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SALES_PERSON_TOKEN" \
  -d '{
    "form_id": "TEST-001",
    "physician_id": "123e4567-e89b-12d3-a456-426614174000",
    "hospital_id": "123e4567-e89b-12d3-a456-426614174001",
    "status": "submitted"
  }'
```

Expected: 400 Bad Request with completeness validation error

### 18. Test submitted form without patient types

```bash
curl -X POST "http://localhost:3000/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SALES_PERSON_TOKEN" \
  -d '{
    "form_id": "TEST-001",
    "physician_id": "123e4567-e89b-12d3-a456-426614174000",
    "hospital_id": "123e4567-e89b-12d3-a456-426614174001",
    "no_of_patients_in_month": 10,
    "status": "submitted"
  }'
```

Expected: 400 Bad Request with completeness validation error

### 19. Test submitted form with inconsistent patient counts

```bash
curl -X POST "http://localhost:3000/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SALES_PERSON_TOKEN" \
  -d '{
    "form_id": "TEST-001",
    "physician_id": "123e4567-e89b-12d3-a456-426614174000",
    "hospital_id": "123e4567-e89b-12d3-a456-426614174001",
    "no_of_patients_in_month": 10,
    "no_of_bmt_patients": 15,
    "status": "submitted"
  }'
```

Expected: 400 Bad Request with completeness validation error

### 20. Test submitted form without treatment data

```bash
curl -X POST "http://localhost:3000/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SALES_PERSON_TOKEN" \
  -d '{
    "form_id": "TEST-001",
    "physician_id": "123e4567-e89b-12d3-a456-426614174000",
    "hospital_id": "123e4567-e89b-12d3-a456-426614174001",
    "no_of_patients_in_month": 10,
    "no_of_bmt_patients": 5,
    "status": "submitted"
  }'
```

Expected: 400 Bad Request with completeness validation error

## Parameter Validation Tests

### 21. Test survey form retrieval with invalid UUID

```bash
curl -X GET "http://localhost:3000/surveyForms/invalid-uuid" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SALES_PERSON_TOKEN"
```

Expected: 400 Bad Request with UUID validation error

## Edge Cases

### 22. Test with empty request body

```bash
curl -X POST "http://localhost:3000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{}'
```

Expected: 400 Bad Request with validation errors for required fields

### 23. Test with null values

```bash
curl -X POST "http://localhost:3000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": null,
    "password": null
  }'
```

Expected: 400 Bad Request with validation errors for required fields

### 24. Test with whitespace-only values

```bash
curl -X POST "http://localhost:3000/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "   ",
    "firstName": "   ",
    "lastName": "   ",
    "password": "   "
  }'
```

Expected: 400 Bad Request with validation errors for required fields

## Notes

- Replace `YOUR_SUPER_ADMIN_TOKEN` and `YOUR_SALES_PERSON_TOKEN` with actual tokens
- All validation errors should return HTTP 400 status code
- Error responses should include detailed validation error messages
- The validation middleware should prevent invalid data from reaching the controllers