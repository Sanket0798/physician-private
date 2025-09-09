#!/bin/bash

# Data Validation Boundary Testing Script
# Tests input validation and error handling

set -e

# Configuration
BASE_URL="http://localhost:3000"
CONTENT_TYPE="Content-Type: application/json"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${YELLOW}=== Data Validation Boundary Testing Suite ===${NC}"
echo ""

# Helper function to test validation
test_validation() {
    local test_name="$1"
    local method="$2"
    local endpoint="$3"
    local token="$4"
    local data="$5"
    local expected_status="$6"
    
    echo -e "${BLUE}Testing: $test_name${NC}"
    
    if [ "$method" = "POST" ]; then
        RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL$endpoint" \
          -H "$CONTENT_TYPE" \
          -H "Authorization: Bearer $token" \
          -d "$data")
    elif [ "$method" = "PUT" ]; then
        RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X PUT "$BASE_URL$endpoint" \
          -H "$CONTENT_TYPE" \
          -H "Authorization: Bearer $token" \
          -d "$data")
    fi
    
    HTTP_STATUS=$(echo $RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    RESPONSE_BODY=$(echo $RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')
    
    if [ "$HTTP_STATUS" = "$expected_status" ]; then
        echo -e "${GREEN}✓ PASS${NC}: Expected $expected_status, got $HTTP_STATUS"
        if [ "$expected_status" = "400" ]; then
            echo "Error message: $(echo $RESPONSE_BODY | grep -o '"message":"[^"]*' | cut -d'"' -f4)"
        fi
    else
        echo -e "${RED}✗ FAIL${NC}: Expected $expected_status, got $HTTP_STATUS"
        echo "Response: $RESPONSE_BODY"
    fi
    echo ""
}

# Get SuperAdmin token for testing
echo -e "${BLUE}Getting SuperAdmin token...${NC}"
SUPERADMIN_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/auth/login" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "admin@medicalsystem.com",
    "password": "admin123"
  }')

HTTP_STATUS=$(echo $SUPERADMIN_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
if [ "$HTTP_STATUS" = "200" ]; then
    RESPONSE_BODY=$(echo $SUPERADMIN_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')
    SUPERADMIN_TOKEN=$(echo "$RESPONSE_BODY" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
    echo -e "${GREEN}SuperAdmin token obtained${NC}"
else
    echo -e "${RED}Failed to get SuperAdmin token${NC}"
    exit 1
fi

echo ""

# Test 1: Email Validation
echo -e "${YELLOW}=== Email Validation Tests ===${NC}"

test_validation "Invalid Email Format - Missing @" "POST" "/auth/register" "" \
  '{"email": "invalidemail", "firstName": "Test", "lastName": "User"}' "400"

test_validation "Invalid Email Format - Missing Domain" "POST" "/auth/register" "" \
  '{"email": "test@", "firstName": "Test", "lastName": "User"}' "400"

test_validation "Invalid Email Format - Missing Local Part" "POST" "/auth/register" "" \
  '{"email": "@domain.com", "firstName": "Test", "lastName": "User"}' "400"

test_validation "Empty Email" "POST" "/auth/register" "" \
  '{"email": "", "firstName": "Test", "lastName": "User"}' "400"

# Test 2: Required Field Validation
echo -e "${YELLOW}=== Required Field Validation Tests ===${NC}"

test_validation "Missing Email in Registration" "POST" "/auth/register" "" \
  '{"firstName": "Test", "lastName": "User"}' "400"

test_validation "Missing First Name in Registration" "POST" "/auth/register" "" \
  '{"email": "test@example.com", "lastName": "User"}' "400"

test_validation "Missing Last Name in Registration" "POST" "/auth/register" "" \
  '{"email": "test@example.com", "firstName": "Test"}' "400"

test_validation "Missing Physician Name" "POST" "/physicians/create" "$SUPERADMIN_TOKEN" \
  '{"specialty": "Cardiology", "email": "dr@hospital.com"}' "400"

test_validation "Missing Hospital Name" "POST" "/hospitals/create" "$SUPERADMIN_TOKEN" \
  '{"city": "Test City", "state": "TS", "pincode": "12345"}' "400"

test_validation "Missing Hospital City" "POST" "/hospitals/create" "$SUPERADMIN_TOKEN" \
  '{"name": "Test Hospital", "state": "TS", "pincode": "12345"}' "400"

test_validation "Missing Hospital State" "POST" "/hospitals/create" "$SUPERADMIN_TOKEN" \
  '{"name": "Test Hospital", "city": "Test City", "pincode": "12345"}' "400"

test_validation "Missing Hospital Pincode" "POST" "/hospitals/create" "$SUPERADMIN_TOKEN" \
  '{"name": "Test Hospital", "city": "Test City", "state": "TS"}' "400"

# Test 3: Data Type Validation
echo -e "${YELLOW}=== Data Type Validation Tests ===${NC}"

test_validation "Invalid Phone Number Type" "POST" "/auth/register" "" \
  '{"email": "test@example.com", "firstName": "Test", "lastName": "User", "phone": 1234567890}' "400"

test_validation "Invalid Patient Count Type" "POST" "/surveyForms/create" "$SUPERADMIN_TOKEN" \
  '{"physician_id": "test-id", "hospital_id": "test-id", "no_of_patients_in_month": "not-a-number"}' "400"

# Test 4: Percentage Range Validation
echo -e "${YELLOW}=== Percentage Range Validation Tests ===${NC}"

# First, create valid physician and hospital for survey tests
PHYSICIAN_RESPONSE=$(curl -s -X POST "$BASE_URL/physicians/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer $SUPERADMIN_TOKEN" \
  -d '{"name": "Dr. Validation Test", "specialty": "Test Specialty"}')

HOSPITAL_RESPONSE=$(curl -s -X POST "$BASE_URL/hospitals/create" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer $SUPERADMIN_TOKEN" \
  -d '{"name": "Validation Test Hospital", "city": "Test City", "state": "TS", "pincode": "12345"}')

PHYSICIAN_ID=$(echo "$PHYSICIAN_RESPONSE" | grep -o '"physician_id":"[^"]*' | cut -d'"' -f4)
HOSPITAL_ID=$(echo "$HOSPITAL_RESPONSE" | grep -o '"hospital_id":"[^"]*' | cut -d'"' -f4)

if [ ! -z "$PHYSICIAN_ID" ] && [ ! -z "$HOSPITAL_ID" ]; then
    test_validation "Percentage Over 100" "POST" "/surveyForms/create" "$SUPERADMIN_TOKEN" \
      "{\"physician_id\": \"$PHYSICIAN_ID\", \"hospital_id\": \"$HOSPITAL_ID\", \"percentage_dasatinib_usage\": 150.0}" "400"

    test_validation "Negative Percentage" "POST" "/surveyForms/create" "$SUPERADMIN_TOKEN" \
      "{\"physician_id\": \"$PHYSICIAN_ID\", \"hospital_id\": \"$HOSPITAL_ID\", \"percentage_dasatinib_usage\": -10.0}" "400"

    test_validation "Invalid Percentage Type" "POST" "/surveyForms/create" "$SUPERADMIN_TOKEN" \
      "{\"physician_id\": \"$PHYSICIAN_ID\", \"hospital_id\": \"$HOSPITAL_ID\", \"percentage_dasatinib_usage\": \"not-a-number\"}" "400"
fi

# Test 5: UUID Format Validation
echo -e "${YELLOW}=== UUID Format Validation Tests ===${NC}"

test_validation "Invalid Physician ID Format" "POST" "/surveyForms/create" "$SUPERADMIN_TOKEN" \
  '{"physician_id": "invalid-uuid", "hospital_id": "test-id", "no_of_patients_in_month": 100}' "400"

test_validation "Invalid Hospital ID Format" "POST" "/surveyForms/create" "$SUPERADMIN_TOKEN" \
  '{"physician_id": "test-id", "hospital_id": "invalid-uuid", "no_of_patients_in_month": 100}' "400"

# Test 6: String Length Validation
echo -e "${YELLOW}=== String Length Validation Tests ===${NC}"

test_validation "Empty Physician Name" "POST" "/physicians/create" "$SUPERADMIN_TOKEN" \
  '{"name": "", "specialty": "Test Specialty"}' "400"

test_validation "Empty Hospital Name" "POST" "/hospitals/create" "$SUPERADMIN_TOKEN" \
  '{"name": "", "city": "Test City", "state": "TS", "pincode": "12345"}' "400"

test_validation "Very Long Email" "POST" "/auth/register" "" \
  '{"email": "verylongemailaddressthatexceedsreasonablelimitsandshouldberejectedduetolengthlimitations@verylongdomainnamethatisunreasonablylong.com", "firstName": "Test", "lastName": "User"}' "400"

# Test 7: Business Logic Validation
echo -e "${YELLOW}=== Business Logic Validation Tests ===${NC}"

test_validation "Duplicate Email Registration" "POST" "/auth/register" "" \
  '{"email": "admin@medicalsystem.com", "firstName": "Duplicate", "lastName": "User"}' "400"

test_validation "Invalid Role Assignment" "POST" "/users/create" "$SUPERADMIN_TOKEN" \
  '{"email": "test@example.com", "name": "Test User", "role": "InvalidRole"}' "400"

test_validation "Invalid Survey Status" "POST" "/surveyForms/create" "$SUPERADMIN_TOKEN" \
  "{\"physician_id\": \"$PHYSICIAN_ID\", \"hospital_id\": \"$HOSPITAL_ID\", \"status\": \"invalid-status\"}" "400"

# Test 8: Authentication Validation
echo -e "${YELLOW}=== Authentication Validation Tests ===${NC}"

test_validation "Empty Email in Login" "POST" "/auth/login" "" \
  '{"email": "", "password": "password123"}' "400"

test_validation "Empty Password in Login" "POST" "/auth/login" "" \
  '{"email": "test@example.com", "password": ""}' "400"

test_validation "Missing Email in Login" "POST" "/auth/login" "" \
  '{"password": "password123"}' "400"

test_validation "Missing Password in Login" "POST" "/auth/login" "" \
  '{"email": "test@example.com"}' "400"

# Test 9: Numeric Range Validation
echo -e "${YELLOW}=== Numeric Range Validation Tests ===${NC}"

if [ ! -z "$PHYSICIAN_ID" ] && [ ! -z "$HOSPITAL_ID" ]; then
    test_validation "Negative Patient Count" "POST" "/surveyForms/create" "$SUPERADMIN_TOKEN" \
      "{\"physician_id\": \"$PHYSICIAN_ID\", \"hospital_id\": \"$HOSPITAL_ID\", \"no_of_patients_in_month\": -10}" "400"

    test_validation "Zero Patient Count (Should be valid)" "POST" "/surveyForms/create" "$SUPERADMIN_TOKEN" \
      "{\"physician_id\": \"$PHYSICIAN_ID\", \"hospital_id\": \"$HOSPITAL_ID\", \"no_of_patients_in_month\": 0, \"status\": \"draft\"}" "201"
fi

# Test 10: JSON Structure Validation
echo -e "${YELLOW}=== JSON Structure Validation Tests ===${NC}"

test_validation "Invalid JSON Structure" "POST" "/auth/register" "" \
  '{"email": "test@example.com", "firstName": "Test", "lastName": "User"' "400"

test_validation "Empty JSON Body" "POST" "/auth/register" "" \
  '{}' "400"

test_validation "Non-JSON Content" "POST" "/auth/register" "" \
  'not-json-content' "400"

echo -e "${YELLOW}=== Data Validation Testing Complete ===${NC}"
echo ""
echo "Summary:"
echo "- All validation tests should return 400 Bad Request for invalid data"
echo "- Valid data should return appropriate success status codes (200/201)"
echo "- Error messages should be descriptive and helpful"
echo "- Validation should occur before any business logic processing"