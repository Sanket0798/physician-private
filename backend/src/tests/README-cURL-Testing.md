# cURL Testing Suite for Medical Survey System

This directory contains comprehensive cURL testing scripts for the Medical Survey System API. The testing suite covers all aspects of the system including authentication, authorization, CRUD operations, and data validation.

## Files Overview

### 1. `curl-test-suite.md`
Comprehensive documentation with individual cURL commands for manual testing. Contains:
- User registration and approval flow
- Authentication and token validation tests
- CRUD operations for all entities
- Permission boundary testing
- Data validation examples
- Error handling scenarios

### 2. `run-curl-tests.sh`
Automated test suite that runs a complete workflow test. Features:
- Automated SuperAdmin login
- User registration and approval flow
- Entity creation (physicians, hospitals, surveys)
- Permission boundary testing
- Token validation tests
- Colored output with pass/fail indicators
- Detailed logging to `curl-test-results.log`

### 3. `permission-boundary-tests.sh`
Focused testing script for role-based access control:
- SuperAdmin permission validation
- SalesPerson permission validation
- Unauthorized access testing
- Resource access control verification
- Authentication boundary testing

### 4. `validation-boundary-tests.sh`
Data validation and error handling tests:
- Email format validation
- Required field validation
- Data type validation
- Percentage range validation
- UUID format validation
- String length validation
- Business logic validation
- JSON structure validation

## Prerequisites

Before running the tests, ensure:

1. **Server is running**: Start the server with `npm start` on port 3000
2. **Database is seeded**: Run `npm run seed` to populate initial data
3. **SuperAdmin exists**: Ensure the default SuperAdmin account is available:
   - Email: `admin@medicalsystem.com`
   - Password: `admin123`

## Usage Instructions

### Running Individual Tests

For manual testing, refer to `curl-test-suite.md` and run individual commands:

```bash
# Example: Test SuperAdmin login
curl -X POST "http://localhost:3000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@medicalsystem.com",
    "password": "admin123"
  }'
```

### Running Automated Test Suite

Make the script executable and run:

```bash
chmod +x src/tests/run-curl-tests.sh
./src/tests/run-curl-tests.sh
```

This will:
- Run 15+ comprehensive tests
- Display colored output showing pass/fail status
- Generate a detailed log file `curl-test-results.log`
- Exit with code 0 if all tests pass, 1 if any fail

### Running Permission Boundary Tests

```bash
chmod +x src/tests/permission-boundary-tests.sh
./src/tests/permission-boundary-tests.sh
```

This script specifically tests:
- SuperAdmin access to all endpoints
- SalesPerson access restrictions
- Proper 403 Forbidden responses
- Authentication requirements (401 Unauthorized)

### Running Validation Tests

```bash
chmod +x src/tests/validation-boundary-tests.sh
./src/tests/validation-boundary-tests.sh
```

This script tests data validation including:
- Invalid email formats
- Missing required fields
- Invalid data types
- Percentage range violations
- UUID format validation

## Test Categories

### 1. Authentication Flow Tests
- Email existence checking
- User registration
- Login with valid/invalid credentials
- Token generation and validation
- Password reset functionality

### 2. Authorization Tests
- Role-based access control
- SuperAdmin permissions
- SalesPerson permissions
- Resource-level access control
- Permission boundary enforcement

### 3. CRUD Operation Tests
- **Users**: Create, read, approve, reset password
- **Physicians**: Create, read, approve (role-based)
- **Hospitals**: Create, read, approve (role-based)
- **Survey Forms**: Create, read, update status

### 4. Data Validation Tests
- Email format validation
- Required field enforcement
- Data type validation
- Range validation (percentages, counts)
- UUID format validation
- String length limits
- Business rule validation

### 5. Error Handling Tests
- Invalid authentication
- Insufficient permissions
- Malformed requests
- Database constraint violations
- Non-existent resource access

## Expected Response Codes

| Code | Meaning | When to Expect |
|------|---------|----------------|
| 200 | OK | Successful GET/PUT requests |
| 201 | Created | Successful POST requests |
| 400 | Bad Request | Validation errors, malformed data |
| 401 | Unauthorized | Missing/invalid authentication |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 500 | Internal Server Error | Server-side errors |

## Test Data Management

The automated scripts create test data with unique identifiers to avoid conflicts:
- Test emails use timestamps: `curltest{timestamp}@example.com`
- Test entities are prefixed with "Curl Test" or "Test"
- Scripts clean up by using unique identifiers

## Troubleshooting

### Common Issues

1. **Connection Refused**
   ```
   curl: (7) Failed to connect to localhost port 3000
   ```
   - Ensure server is running: `npm start`
   - Check if port 3000 is available

2. **Authentication Failures**
   ```
   {"success": false, "error": {"message": "Invalid credentials"}}
   ```
   - Verify SuperAdmin account exists in database
   - Check if database is properly seeded

3. **Permission Denied**
   ```
   {"success": false, "error": {"message": "Insufficient permissions"}}
   ```
   - Verify token is valid and not expired
   - Check if user has correct role assignment

4. **Validation Errors**
   ```
   {"success": false, "error": {"message": "Validation failed"}}
   ```
   - Check request payload format
   - Ensure all required fields are provided
   - Verify data types and formats

### Debug Mode

For detailed debugging, add `-v` flag to curl commands:

```bash
curl -v -X POST "http://localhost:3000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@medicalsystem.com", "password": "admin123"}'
```

### Log Analysis

Check the generated log file for detailed test results:

```bash
cat curl-test-results.log
```

The log contains:
- Test execution timestamps
- Pass/fail status for each test
- Response details for failed tests
- Summary statistics

## Integration with CI/CD

The automated test scripts can be integrated into CI/CD pipelines:

```bash
# In your CI script
npm start &
SERVER_PID=$!
sleep 5  # Wait for server to start

# Run tests
./src/tests/run-curl-tests.sh

# Cleanup
kill $SERVER_PID
```

## Contributing

When adding new tests:

1. Add individual cURL commands to `curl-test-suite.md`
2. Include automated tests in `run-curl-tests.sh`
3. Add specific boundary tests to appropriate specialized scripts
4. Update this README with new test categories
5. Ensure tests are idempotent and don't interfere with each other

## Security Considerations

- Test scripts use temporary test data
- Tokens are not logged in plain text
- Test accounts are clearly identified
- Scripts don't expose production credentials
- Validation tests help ensure security boundaries