#!/bin/bash

# Medical Survey System - Automated cURL Test Suite
# This script runs comprehensive tests for all API endpoints

set -e  # Exit on any error

# Configuration
BASE_URL="http://localhost:3000"
CONTENT_TYPE="Content-Type: application/json"
TEST_EMAIL="curltest$(date +%s)@example.com"
TEST_RESULTS_FILE="curl-test-results.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Initialize test results log
echo "=== Medical Survey System cURL Test Results ===" > $TEST_RESULTS_FILE
echo "Test started at: $(date)" >> $TEST_RESULTS_FILE
echo "" >> $TEST_RESULTS_FILE

# Helper function to log test results
log_test() {
    local test_name="$1"
    local status="$2"
    local response="$3"
    
    echo -e "${BLUE}Testing: $test_name${NC}"
    if [ "$status" = "PASS" ]; then
        echo -e "${GREEN}✓ PASS${NC}: $test_name"
        echo "PASS: $test_name" >> $TEST_RESULTS_FILE
    else
        echo -e "${RED}✗ FAIL${NC}: $test_name"
        echo "FAIL: $test_name" >> $TEST_RESULTS_FILE
        echo "Response: $response" >> $TEST_RESULTS_FILE
    fi
    echo "" >> $TEST_RESULTS_FILE
}

# Helper function to extract JSON value
extract_json_value() {
    local json="$1"
    local key="$2"
    echo "$json" | grep -o "\"$key\":\"[^\"]*" | cut -d'"' -f4
}

# Helper function to check HTTP status
check_status() {
    local expected="$1"
    local actual="$2"
    if [ "$actual" = "$expected" ]; then
        echo "PASS"
    else
        echo "FAIL"
    fi
}

echo -e "${YELLOW}=== Medical Survey System cURL Test Suite ===${NC}"
echo ""

# Test 1: SuperAdmin Login
echo -e "${BLUE}1. Testing SuperAdmin Authentication...${NC}"
SUPERADMIN_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/auth/login" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "admin@medicalsystem.com",
    "password": "admin123"
  }')

HTTP_STATUS=$(echo $SUPERADMIN_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
RESPONSE_BODY=$(echo $SUPERADMIN_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

if [ "$HTTP_STATUS" = "200" ]; then
    SUPERADMIN_TOKEN=$(extract_json_value "$RESPONSE_BODY" "token")
    log_test "SuperAdmin Login" "PASS" "$RESPONSE_BODY"
    echo "SuperAdmin Token obtained: ${SUPERADMIN_TOKEN:0:20}..."
else
    log_test "SuperAdmin Login" "FAIL" "HTTP $HTTP_STATUS: $RESPONSE_BODY"
    echo -e "${RED}Cannot proceed without SuperAdmin token. Exiting.${NC}"
    exit 1
fi

# Test 2: Check Email (Non-existing)
echo -e "${BLUE}2. Testing Email Check (Non-existing)...${NC}"
EMAIL_CHECK_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/auth/checkEmail" \
  -H "$CONTENT_TYPE" \
  -d "{\"email\": \"$TEST_EMAIL\"}")

HTTP_STATUS=$(echo $EMAIL_CHECK_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
RESPONSE_BODY=$(echo $EMAIL_CHECK_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

if [ "$HTTP_STATUS" = "200" ] && [[ "$RESPONSE_BODY" == *"\"exists\":false"* ]]; then
    log_test "Email Check (Non-existing)" "PASS" "$RESPONSE_BODY"
else
    log_test "Email Check (Non-existing)" "FAIL" "HTTP $HTTP_STATUS: $RESPONSE_BODY"
fi

# Test 3: User Registration
echo -e "${BLUE}3. Testing User Registration...${NC}"
REGISTER_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/auth/register" \
  -H "$CONTENT_TYPE" \
  -d "{
    \"email\": \"$TEST_EMAIL\",
    \"firstName\": \"Curl\",
    \"lastName\": \"Test\",
    \"phone\": \"1234567890\"
  }")

HTTP_STATUS=$(echo $REGISTER_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
RESPONSE_BODY=$(echo $REGISTER_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

if [ "$HTTP_STATUS" = "201" ]; then
    PENDING_USER_ID=$(extract_json_value "$RESPONSE_BODY" "user_id")
    log_test "User Registration" "PASS" "$RESPONSE_BODY"
    echo "Pending User ID: $PENDING_USER_ID"
else
    log_test "User Registration" "FAIL" "HTTP $HTTP_STATUS: $RESPONSE_BODY"
fi

# Test 4: Get All Users (SuperAdmin)
echo -e "${BLUE}4. Testing Get All Users (SuperAdmin)...${NC}"
USERS_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/users/all" \
  -H "Authorization: Bearer $SUPERADMIN_TOKEN")

HTTP_STATUS=$(echo $USERS_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
RESPONSE_BODY=$(echo $USERS_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

if [ "$HTTP_STATUS" = "200" ]; then
    log_test "Get All Users (SuperAdmin)" "PASS" "$RESPONSE_BODY"
else
    log_test "Get All Users (SuperAdmin)" "FAIL" "HTTP $HTTP_STATUS: $RESPONSE_BODY"
fi

# Test 5: Approve User
if [ ! -z "$PENDING_USER_ID" ]; then
    echo -e "${BLUE}5. Testing User Approval...${NC}"
    APPROVE_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X PUT "$BASE_URL/users/approve" \
      -H "$CONTENT_TYPE" \
      -H "Authorization: Bearer $SUPERADMIN_TOKEN" \
      -d "{
        \"userId\": \"$PENDING_USER_ID\",
        \"role\": \"SalesPerson\"
      }")

    HTTP_STATUS=$(echo $APPROVE_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    RESPONSE_BODY=$(echo $APPROVE_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

    if [ "$HTTP_STATUS" = "200" ]; then
        GENERATED_PASSWORD=$(extract_json_value "$RESPONSE_BODY" "password")
        log_test "User Approval" "PASS" "$RESPONSE_BODY"
        echo "Generated Password: $GENERATED_PASSWORD"
    else
        log_test "User Approval" "FAIL" "HTTP $HTTP_STATUS: $RESPONSE_BODY"
    fi
fi

# Test 6: Login with Approved User
if [ ! -z "$GENERATED_PASSWORD" ]; then
    echo -e "${BLUE}6. Testing Approved User Login...${NC}"
    USER_LOGIN_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/auth/login" \
      -H "$CONTENT_TYPE" \
      -d "{
        \"email\": \"$TEST_EMAIL\",
        \"password\": \"$GENERATED_PASSWORD\"
      }")

    HTTP_STATUS=$(echo $USER_LOGIN_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    RESPONSE_BODY=$(echo $USER_LOGIN_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

    if [ "$HTTP_STATUS" = "200" ]; then
        SALESPERSON_TOKEN=$(extract_json_value "$RESPONSE_BODY" "token")
        log_test "Approved User Login" "PASS" "$RESPONSE_BODY"
        echo "SalesPerson Token obtained: ${SALESPERSON_TOKEN:0:20}..."
    else
        log_test "Approved User Login" "FAIL" "HTTP $HTTP_STATUS: $RESPONSE_BODY"
    fi
fi

# Test 7: Create Physician (SuperAdmin)
echo -e "${BLUE}7. Testing Create Physician (SuperAdmin)...${NC}"
PHYSICIAN_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/physicians/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer $SUPERADMIN_TOKEN" \
  -d '{
    "name": "Dr. Curl Test",
    "specialty": "Test Specialty",
    "email": "dr.curltest@hospital.com",
    "phone": "1234567890"
  }')

HTTP_STATUS=$(echo $PHYSICIAN_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
RESPONSE_BODY=$(echo $PHYSICIAN_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

if [ "$HTTP_STATUS" = "201" ]; then
    PHYSICIAN_ID=$(extract_json_value "$RESPONSE_BODY" "physician_id")
    log_test "Create Physician (SuperAdmin)" "PASS" "$RESPONSE_BODY"
    echo "Physician ID: $PHYSICIAN_ID"
else
    log_test "Create Physician (SuperAdmin)" "FAIL" "HTTP $HTTP_STATUS: $RESPONSE_BODY"
fi

# Test 8: Create Hospital (SuperAdmin)
echo -e "${BLUE}8. Testing Create Hospital (SuperAdmin)...${NC}"
HOSPITAL_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/hospitals/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer $SUPERADMIN_TOKEN" \
  -d '{
    "name": "Curl Test Hospital",
    "address": "123 Test Street",
    "city": "Test City",
    "state": "TS",
    "pincode": "12345",
    "email": "test@curlhospital.com",
    "phone": "5551234567"
  }')

HTTP_STATUS=$(echo $HOSPITAL_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
RESPONSE_BODY=$(echo $HOSPITAL_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

if [ "$HTTP_STATUS" = "201" ]; then
    HOSPITAL_ID=$(extract_json_value "$RESPONSE_BODY" "hospital_id")
    log_test "Create Hospital (SuperAdmin)" "PASS" "$RESPONSE_BODY"
    echo "Hospital ID: $HOSPITAL_ID"
else
    log_test "Create Hospital (SuperAdmin)" "FAIL" "HTTP $HTTP_STATUS: $RESPONSE_BODY"
fi

# Test 9: Permission Boundary - SalesPerson tries to access users (Should Fail)
if [ ! -z "$SALESPERSON_TOKEN" ]; then
    echo -e "${BLUE}9. Testing Permission Boundary (SalesPerson accessing users)...${NC}"
    PERMISSION_TEST_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/users/all" \
      -H "Authorization: Bearer $SALESPERSON_TOKEN")

    HTTP_STATUS=$(echo $PERMISSION_TEST_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    RESPONSE_BODY=$(echo $PERMISSION_TEST_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

    if [ "$HTTP_STATUS" = "403" ]; then
        log_test "Permission Boundary Test" "PASS" "Correctly denied access: $RESPONSE_BODY"
    else
        log_test "Permission Boundary Test" "FAIL" "Expected 403, got HTTP $HTTP_STATUS: $RESPONSE_BODY"
    fi
fi

# Test 10: Create Survey Form (SalesPerson)
if [ ! -z "$SALESPERSON_TOKEN" ] && [ ! -z "$PHYSICIAN_ID" ] && [ ! -z "$HOSPITAL_ID" ]; then
    echo -e "${BLUE}10. Testing Create Survey Form (SalesPerson)...${NC}"
    SURVEY_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/surveyForms/create" \
      -H "$CONTENT_TYPE" \
      -H "Authorization: Bearer $SALESPERSON_TOKEN" \
      -d "{
        \"physician_id\": \"$PHYSICIAN_ID\",
        \"hospital_id\": \"$HOSPITAL_ID\",
        \"no_of_patients_in_month\": 100,
        \"no_of_bmt_patients\": 20,
        \"no_of_cml_patients\": 25,
        \"no_of_aml_patients\": 15,
        \"no_of_all_patients\": 10,
        \"no_of_mds_patients\": 8,
        \"no_of_et_patients\": 5,
        \"no_of_pv_patients\": 7,
        \"no_of_mf_patients\": 3,
        \"percentage_dasatinib_usage\": 45.5,
        \"percentage_imatinib_usage\": 35.2,
        \"percentage_nilotinib_usage\": 19.3,
        \"percentage_bosutinib_usage\": 0.0,
        \"percentage_ponatinib_usage\": 0.0,
        \"percentage_asciminib_usage\": 0.0,
        \"status\": \"draft\"
      }")

    HTTP_STATUS=$(echo $SURVEY_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    RESPONSE_BODY=$(echo $SURVEY_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

    if [ "$HTTP_STATUS" = "201" ]; then
        SURVEY_ID=$(extract_json_value "$RESPONSE_BODY" "id")
        log_test "Create Survey Form (SalesPerson)" "PASS" "$RESPONSE_BODY"
        echo "Survey ID: $SURVEY_ID"
    else
        log_test "Create Survey Form (SalesPerson)" "FAIL" "HTTP $HTTP_STATUS: $RESPONSE_BODY"
    fi
fi

# Test 11: Invalid Token Test
echo -e "${BLUE}11. Testing Invalid Token...${NC}"
INVALID_TOKEN_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/users/all" \
  -H "Authorization: Bearer invalid_token_here")

HTTP_STATUS=$(echo $INVALID_TOKEN_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
RESPONSE_BODY=$(echo $INVALID_TOKEN_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

if [ "$HTTP_STATUS" = "401" ]; then
    log_test "Invalid Token Test" "PASS" "Correctly rejected invalid token: $RESPONSE_BODY"
else
    log_test "Invalid Token Test" "FAIL" "Expected 401, got HTTP $HTTP_STATUS: $RESPONSE_BODY"
fi

# Test 12: Missing Token Test
echo -e "${BLUE}12. Testing Missing Token...${NC}"
MISSING_TOKEN_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/users/all")

HTTP_STATUS=$(echo $MISSING_TOKEN_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
RESPONSE_BODY=$(echo $MISSING_TOKEN_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

if [ "$HTTP_STATUS" = "401" ]; then
    log_test "Missing Token Test" "PASS" "Correctly rejected missing token: $RESPONSE_BODY"
else
    log_test "Missing Token Test" "FAIL" "Expected 401, got HTTP $HTTP_STATUS: $RESPONSE_BODY"
fi

# Test 13: Data Validation Test (Invalid Email)
echo -e "${BLUE}13. Testing Data Validation (Invalid Email)...${NC}"
VALIDATION_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/auth/register" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "invalid-email-format",
    "firstName": "Test",
    "lastName": "User"
  }')

HTTP_STATUS=$(echo $VALIDATION_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
RESPONSE_BODY=$(echo $VALIDATION_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

if [ "$HTTP_STATUS" = "400" ]; then
    log_test "Data Validation (Invalid Email)" "PASS" "Correctly rejected invalid email: $RESPONSE_BODY"
else
    log_test "Data Validation (Invalid Email)" "FAIL" "Expected 400, got HTTP $HTTP_STATUS: $RESPONSE_BODY"
fi

# Test 14: Get All Physicians
echo -e "${BLUE}14. Testing Get All Physicians...${NC}"
PHYSICIANS_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/physicians/all" \
  -H "Authorization: Bearer $SUPERADMIN_TOKEN")

HTTP_STATUS=$(echo $PHYSICIANS_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
RESPONSE_BODY=$(echo $PHYSICIANS_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

if [ "$HTTP_STATUS" = "200" ]; then
    log_test "Get All Physicians" "PASS" "$RESPONSE_BODY"
else
    log_test "Get All Physicians" "FAIL" "HTTP $HTTP_STATUS: $RESPONSE_BODY"
fi

# Test 15: Get All Hospitals
echo -e "${BLUE}15. Testing Get All Hospitals...${NC}"
HOSPITALS_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL/hospitals/all" \
  -H "Authorization: Bearer $SUPERADMIN_TOKEN")

HTTP_STATUS=$(echo $HOSPITALS_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
RESPONSE_BODY=$(echo $HOSPITALS_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')

if [ "$HTTP_STATUS" = "200" ]; then
    log_test "Get All Hospitals" "PASS" "$RESPONSE_BODY"
else
    log_test "Get All Hospitals" "FAIL" "HTTP $HTTP_STATUS: $RESPONSE_BODY"
fi

# Final Summary
echo ""
echo -e "${YELLOW}=== Test Summary ===${NC}"
TOTAL_TESTS=$(grep -c "Testing:" $TEST_RESULTS_FILE)
PASSED_TESTS=$(grep -c "PASS:" $TEST_RESULTS_FILE)
FAILED_TESTS=$(grep -c "FAIL:" $TEST_RESULTS_FILE)

echo -e "Total Tests: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "Passed: ${GREEN}$PASSED_TESTS${NC}"
echo -e "Failed: ${RED}$FAILED_TESTS${NC}"

echo ""
echo "Detailed results saved to: $TEST_RESULTS_FILE"
echo "Test completed at: $(date)"

# Add summary to log file
echo "" >> $TEST_RESULTS_FILE
echo "=== SUMMARY ===" >> $TEST_RESULTS_FILE
echo "Total Tests: $TOTAL_TESTS" >> $TEST_RESULTS_FILE
echo "Passed: $PASSED_TESTS" >> $TEST_RESULTS_FILE
echo "Failed: $FAILED_TESTS" >> $TEST_RESULTS_FILE
echo "Test completed at: $(date)" >> $TEST_RESULTS_FILE

if [ "$FAILED_TESTS" -gt 0 ]; then
    exit 1
else
    echo -e "${GREEN}All tests passed!${NC}"
    exit 0
fi