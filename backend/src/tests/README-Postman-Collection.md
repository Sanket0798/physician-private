# Medical Survey System - Postman Collection Guide

## Overview

This comprehensive Postman collection provides complete API testing coverage for the Medical Survey System. It includes authentication flows, role-based permission testing, data validation tests, and error condition scenarios.

## Collection Structure

### 0. Setup & Health Check
- **Health Check**: Verifies the API server is running

### 1. Authentication Flow
- **Check Email - Existing User**: Tests email existence validation
- **Login - SuperAdmin**: Authenticates SuperAdmin and stores token
- **Login - SalesPerson**: Authenticates SalesPerson and stores token
- **Register - New SalesPerson**: Creates new user registration (pending approval)

### 2. User Management (SuperAdmin Only)
- **Get All Users**: Retrieves all system users
- **Approve User**: Approves pending user registrations

### 3. Physician Management
- **Get All Physicians**: Lists physicians (both roles)
- **Create Physician - SuperAdmin**: Creates physician with immediate approval
- **Create Physician - SalesPerson**: Creates physician requiring approval
- **Approve Physician**: SuperAdmin approves pending physicians

### 4. Hospital Management
- **Get All Hospitals**: Lists hospitals (both roles)
- **Create Hospital - SuperAdmin**: Creates hospital with immediate approval
- **Create Hospital - SalesPerson**: Creates hospital requiring approval
- **Approve Hospital**: SuperAdmin approves pending hospitals

### 5. Survey Form Management
- **Create Survey Form**: Creates comprehensive survey with all statistical fields
- **Get All Survey Forms**: Lists surveys (filtered by role)
- **Get Survey Form by ID**: Retrieves specific survey form

### 6. Role-Based Permission Tests
- **SalesPerson tries User Management**: Should fail with 403
- **SuperAdmin tries Survey Creation**: Should fail with 403
- **No Authentication Token**: Should fail with 401

### 7. Data Validation Tests
- **Login - Missing Email**: Tests required field validation
- **Login - Invalid Email Format**: Tests email format validation
- **Create Physician - Missing Required Fields**: Tests required field validation
- **Invalid UUID Format Test**: Tests UUID format validation

### 8. Error Condition Tests
- **Route Not Found**: Tests 404 error handling
- **Invalid Token Format**: Tests token validation
- **Login with Invalid Credentials**: Tests authentication errors
- **Record Not Found**: Tests database record not found scenarios

## Setup Instructions

### 1. Import Collection
1. Open Postman
2. Click "Import" button
3. Select the `medical-survey-api.postman_collection.json` file
4. The collection will be imported with all requests and tests

### 2. Environment Setup
The collection includes default environment variables, but you can customize them:

**Required Variables:**
- `baseUrl`: API server URL (default: http://localhost:3000)
- `superAdminEmail`: SuperAdmin email (default: admin@example.com)
- `superAdminPassword`: SuperAdmin password (default: admin123)
- `salesPersonEmail`: SalesPerson email (default: sales@example.com)
- `salesPersonPassword`: SalesPerson password (default: sales123)

**Auto-Generated Variables:**
These are automatically set during test execution:
- `superAdminToken`: JWT token for SuperAdmin
- `salesPersonToken`: JWT token for SalesPerson
- `pendingUserId`: ID of newly registered user
- `activePhysicianId`: ID of approved physician
- `pendingPhysicianId`: ID of pending physician
- `activeHospitalId`: ID of approved hospital
- `pendingHospitalId`: ID of pending hospital
- `surveyFormId`: ID of created survey form

### 3. Database Prerequisites
Before running the collection, ensure:
1. Database is running and seeded with test data
2. SuperAdmin user exists with credentials: admin@example.com / admin123
3. SalesPerson user exists with credentials: sales@example.com / sales123

You can create test users by running:
```bash
node src/tests/create-test-users.js
```

## Running Tests

### Option 1: Run Entire Collection
1. Right-click on the collection name
2. Select "Run collection"
3. Configure run settings (iterations, delay, etc.)
4. Click "Run Medical Survey System"

### Option 2: Run Individual Folders
1. Right-click on any folder (e.g., "1. Authentication Flow")
2. Select "Run folder"
3. All requests in that folder will execute sequentially

### Option 3: Run Individual Requests
1. Click on any request
2. Click "Send" button
3. View response and test results

## Test Execution Order

**Recommended execution order for full workflow testing:**

1. **Setup & Health Check** - Verify API is running
2. **Authentication Flow** - Login and get tokens
3. **User Management** - Test user operations (SuperAdmin only)
4. **Physician Management** - Test physician CRUD and approval workflow
5. **Hospital Management** - Test hospital CRUD and approval workflow
6. **Survey Form Management** - Test survey form operations
7. **Role-Based Permission Tests** - Verify access control
8. **Data Validation Tests** - Test input validation
9. **Error Condition Tests** - Test error handling

## Test Assertions

Each request includes comprehensive test assertions:

### Success Scenarios
- Status code validation (200, 201, etc.)
- Response structure validation
- Data integrity checks
- Token storage for subsequent requests

### Error Scenarios
- Error status code validation (400, 401, 403, 404, 409)
- Error response structure validation
- Specific error code validation
- Error message validation

### Global Tests
All requests include global tests for:
- Response time (< 5000ms)
- Content-Type header validation
- Response structure validation

## Authentication Flow

The collection handles authentication automatically:

1. **Login requests** store JWT tokens in environment variables
2. **Subsequent requests** use stored tokens in Authorization headers
3. **Token expiration** is handled gracefully with appropriate error tests

## Permission Testing

The collection thoroughly tests role-based access control:

### SuperAdmin Permissions
- User management (create, approve, reset password)
- Physician approval
- Hospital approval
- View all survey forms

### SalesPerson Permissions
- Create physicians (requires approval)
- Create hospitals (requires approval)
- Create and manage survey forms
- View own survey forms

### Forbidden Actions
- SalesPerson accessing user management
- SuperAdmin creating survey forms
- Any action without authentication

## Data Validation Testing

The collection tests various validation scenarios:

### Required Fields
- Missing email in login
- Missing specialty in physician creation
- Missing required survey form fields

### Format Validation
- Invalid email format
- Invalid UUID format
- Invalid percentage values (> 100%)
- Invalid pincode format

### Business Logic Validation
- Duplicate email registration
- Survey form completeness
- Approval workflow validation

## Error Handling Testing

Comprehensive error condition testing:

### Authentication Errors
- Invalid credentials
- Missing authentication token
- Invalid token format
- Token expiration

### Authorization Errors
- Insufficient permissions
- Role-based access violations

### Validation Errors
- Missing required fields
- Invalid data formats
- Business rule violations

### Database Errors
- Record not found
- Duplicate entries
- Foreign key violations

## Troubleshooting

### Common Issues

1. **Authentication Failures**
   - Verify test user credentials exist in database
   - Check if users are active (isActive = true)
   - Ensure JWT_SECRET is configured correctly

2. **Permission Errors**
   - Verify user roles are set correctly
   - Check permission mappings in constants.js
   - Ensure tokens are being stored and used correctly

3. **Validation Errors**
   - Check required field validation in middleware
   - Verify data format requirements
   - Ensure validation middleware is applied to routes

4. **Database Errors**
   - Verify database connection
   - Check if required test data exists
   - Ensure foreign key relationships are valid

### Debug Tips

1. **Check Environment Variables**
   - View current environment in Postman
   - Verify all required variables are set
   - Check token values after login

2. **Review Test Results**
   - Check test tab for detailed assertion results
   - Review response body for error details
   - Verify response headers

3. **Console Logging**
   - Add console.log statements in test scripts
   - Use pm.test.skip() to temporarily disable tests
   - Check Postman console for detailed logs

## Collection Maintenance

### Adding New Tests
1. Create new request in appropriate folder
2. Add comprehensive test assertions
3. Update environment variables if needed
4. Document new tests in this README

### Updating Existing Tests
1. Modify request parameters as needed
2. Update test assertions for new requirements
3. Verify dependent tests still pass
4. Update documentation

### Version Control
- Keep collection file in version control
- Document changes in commit messages
- Tag releases for major updates
- Maintain backward compatibility when possible

## Integration with CI/CD

The collection can be integrated with automated testing:

### Newman (Command Line)
```bash
# Install Newman
npm install -g newman

# Run collection
newman run medical-survey-api.postman_collection.json \
  --environment medical-survey-env.json \
  --reporters cli,json \
  --reporter-json-export results.json
```

### GitHub Actions
```yaml
- name: Run Postman Collection
  run: |
    newman run src/tests/medical-survey-api.postman_collection.json \
      --env-var baseUrl=${{ env.API_URL }} \
      --reporters cli,junit \
      --reporter-junit-export test-results.xml
```

This comprehensive Postman collection provides complete API testing coverage and serves as both a testing tool and API documentation for the Medical Survey System.