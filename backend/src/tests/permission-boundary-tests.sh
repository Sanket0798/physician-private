#!/bin/bash

# Permission Boundary Testing Script
# Tests role-based access control and authorization boundaries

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

echo -e "${YELLOW}=== Permission Boundary Testing Suite ===${NC}"
echo ""

# Helper function to extract JSON value
extract_json_value() {
    local json="$1"
    local key="$2"
    echo "$json" | grep -o "\"$key\":\"[^\"]*" | cut -d'"' -f4
}

# Helper function to test permission
test_permission() {
    local test_name="$1"
    local method="$2"
    local endpoint="$3"
    local token="$4"
    local data="$5"
    local expected_status="$6"
    
    echo -e "${BLUE}Testing: $test_name${NC}"
    
    if [ "$method" = "GET" ]; then
        RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "$BASE_URL$endpoint" \
          -H "Authorization: Bearer $token")
    elif [ "$method" = "POST" ]; then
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
    else
        echo -e "${RED}✗ FAIL${NC}: Expected $expected_status, got $HTTP_STATUS"
        echo "Response: $RESPONSE_BODY"
    fi
    echo ""
}

# Step 1: Get tokens for both roles
echo -e "${BLUE}1. Obtaining authentication tokens...${NC}"

# SuperAdmin Login
SUPERADMIN_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/auth/login" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "admin@medicalsystem.com",
    "password": "admin123"
  }')

HTTP_STATUS=$(echo $SUPERADMIN_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
if [ "$HTTP_STATUS" = "200" ]; then
    RESPONSE_BODY=$(echo $SUPERADMIN_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')
    SUPERADMIN_TOKEN=$(extract_json_value "$RESPONSE_BODY" "token")
    echo -e "${GREEN}SuperAdmin token obtained${NC}"
else
    echo -e "${RED}Failed to get SuperAdmin token${NC}"
    exit 1
fi

# Try to get SalesPerson token (assuming one exists)
# First, let's create a SalesPerson if needed
TEST_SALESPERSON_EMAIL="salesperson.test@example.com"

# Check if salesperson exists
curl -s -X POST "$BASE_URL/auth/checkEmail" \
  -H "$CONTENT_TYPE" \
  -d "{\"email\": \"$TEST_SALESPERSON_EMAIL\"}" > /dev/null

# Create and approve salesperson
curl -s -X POST "$BASE_URL/auth/register" \
  -H "$CONTENT_TYPE" \
  -d "{
    \"email\": \"$TEST_SALESPERSON_EMAIL\",
    \"firstName\": \"Test\",
    \"lastName\": \"SalesPerson\",
    \"phone\": \"9876543210\"
  }" > /dev/null

# Get user ID and approve
USERS_RESPONSE=$(curl -s -X GET "$BASE_URL/users/all" \
  -H "Authorization: Bearer $SUPERADMIN_TOKEN")

# Extract user ID (simplified - in real scenario you'd parse JSON properly)
SALESPERSON_USER_ID=$(echo "$USERS_RESPONSE" | grep -A 10 "$TEST_SALESPERSON_EMAIL" | grep -o '"user_id":"[^"]*' | cut -d'"' -f4 | head -1)

if [ ! -z "$SALESPERSON_USER_ID" ]; then
    APPROVE_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X PUT "$BASE_URL/users/approve" \
      -H "$CONTENT_TYPE" \
      -H "Authorization: Bearer $SUPERADMIN_TOKEN" \
      -d "{
        \"userId\": \"$SALESPERSON_USER_ID\",
        \"role\": \"SalesPerson\"
      }")
    
    HTTP_STATUS=$(echo $APPROVE_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    if [ "$HTTP_STATUS" = "200" ]; then
        RESPONSE_BODY=$(echo $APPROVE_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')
        GENERATED_PASSWORD=$(extract_json_value "$RESPONSE_BODY" "password")
        
        # Login as SalesPerson
        SALESPERSON_LOGIN_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/auth/login" \
          -H "$CONTENT_TYPE" \
          -d "{
            \"email\": \"$TEST_SALESPERSON_EMAIL\",
            \"password\": \"$GENERATED_PASSWORD\"
          }")
        
        HTTP_STATUS=$(echo $SALESPERSON_LOGIN_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
        if [ "$HTTP_STATUS" = "200" ]; then
            RESPONSE_BODY=$(echo $SALESPERSON_LOGIN_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')
            SALESPERSON_TOKEN=$(extract_json_value "$RESPONSE_BODY" "token")
            echo -e "${GREEN}SalesPerson token obtained${NC}"
        fi
    fi
fi

echo ""

# Step 2: Test SuperAdmin Permissions (Should PASS)
echo -e "${YELLOW}=== Testing SuperAdmin Permissions (Should PASS) ===${NC}"

test_permission "SuperAdmin - Get All Users" "GET" "/users/all" "$SUPERADMIN_TOKEN" "" "200"

test_permission "SuperAdmin - Create User" "POST" "/users/create" "$SUPERADMIN_TOKEN" \
  '{"email": "test.admin@example.com", "name": "Test Admin User", "role": "SalesPerson"}' "201"

test_permission "SuperAdmin - Get All Physicians" "GET" "/physicians/all" "$SUPERADMIN_TOKEN" "" "200"

test_permission "SuperAdmin - Create Physician" "POST" "/physicians/create" "$SUPERADMIN_TOKEN" \
  '{"name": "Dr. Admin Test", "specialty": "Test Specialty"}' "201"

test_permission "SuperAdmin - Get All Hospitals" "GET" "/hospitals/all" "$SUPERADMIN_TOKEN" "" "200"

test_permission "SuperAdmin - Create Hospital" "POST" "/hospitals/create" "$SUPERADMIN_TOKEN" \
  '{"name": "Admin Test Hospital", "city": "Test City", "state": "TS", "pincode": "12345"}' "201"

test_permission "SuperAdmin - Get All Survey Forms" "GET" "/surveyForms/all" "$SUPERADMIN_TOKEN" "" "200"

# Step 3: Test SalesPerson Valid Permissions (Should PASS)
if [ ! -z "$SALESPERSON_TOKEN" ]; then
    echo -e "${YELLOW}=== Testing SalesPerson Valid Permissions (Should PASS) ===${NC}"
    
    test_permission "SalesPerson - Get All Physicians" "GET" "/physicians/all" "$SALESPERSON_TOKEN" "" "200"
    
    test_permission "SalesPerson - Create Physician (Needs Approval)" "POST" "/physicians/create" "$SALESPERSON_TOKEN" \
      '{"name": "Dr. Sales Test", "specialty": "Sales Specialty"}' "201"
    
    test_permission "SalesPerson - Get All Hospitals" "GET" "/hospitals/all" "$SALESPERSON_TOKEN" "" "200"
    
    test_permission "SalesPerson - Create Hospital (Needs Approval)" "POST" "/hospitals/create" "$SALESPERSON_TOKEN" \
      '{"name": "Sales Test Hospital", "city": "Sales City", "state": "SC", "pincode": "54321"}' "201"
    
    test_permission "SalesPerson - Get Own Survey Forms" "GET" "/surveyForms/all" "$SALESPERSON_TOKEN" "" "200"
fi

# Step 4: Test SalesPerson Invalid Permissions (Should FAIL with 403)
if [ ! -z "$SALESPERSON_TOKEN" ]; then
    echo -e "${YELLOW}=== Testing SalesPerson Invalid Permissions (Should FAIL with 403) ===${NC}"
    
    test_permission "SalesPerson - Get All Users (FORBIDDEN)" "GET" "/users/all" "$SALESPERSON_TOKEN" "" "403"
    
    test_permission "SalesPerson - Create User (FORBIDDEN)" "POST" "/users/create" "$SALESPERSON_TOKEN" \
      '{"email": "forbidden@example.com", "name": "Forbidden User", "role": "SalesPerson"}' "403"
    
    test_permission "SalesPerson - Approve User (FORBIDDEN)" "PUT" "/users/approve" "$SALESPERSON_TOKEN" \
      '{"userId": "some-id", "role": "SalesPerson"}' "403"
    
    test_permission "SalesPerson - Reset Password (FORBIDDEN)" "PUT" "/users/resetPassword" "$SALESPERSON_TOKEN" \
      '{"userId": "some-id"}' "403"
    
    test_permission "SalesPerson - Approve Physician (FORBIDDEN)" "PUT" "/physicians/approve" "$SALESPERSON_TOKEN" \
      '{"physicianId": "some-id"}' "403"
    
    test_permission "SalesPerson - Approve Hospital (FORBIDDEN)" "PUT" "/hospitals/approve" "$SALESPERSON_TOKEN" \
      '{"hospitalId": "some-id"}' "403"
fi

# Step 5: Test Authentication Boundary (Should FAIL with 401)
echo -e "${YELLOW}=== Testing Authentication Boundary (Should FAIL with 401) ===${NC}"

test_permission "No Token - Get Users (UNAUTHORIZED)" "GET" "/users/all" "" "" "401"

test_permission "Invalid Token - Get Users (UNAUTHORIZED)" "GET" "/users/all" "invalid_token_here" "" "401"

test_permission "No Token - Get Physicians (UNAUTHORIZED)" "GET" "/physicians/all" "" "" "401"

test_permission "No Token - Get Hospitals (UNAUTHORIZED)" "GET" "/hospitals/all" "" "" "401"

test_permission "No Token - Get Survey Forms (UNAUTHORIZED)" "GET" "/surveyForms/all" "" "" "401"

# Step 6: Test Resource Access Control
if [ ! -z "$SALESPERSON_TOKEN" ] && [ ! -z "$SUPERADMIN_TOKEN" ]; then
    echo -e "${YELLOW}=== Testing Resource Access Control ===${NC}"
    
    # Create a survey form as SalesPerson first
    # We need physician and hospital IDs
    PHYSICIANS_RESPONSE=$(curl -s -X GET "$BASE_URL/physicians/all" \
      -H "Authorization: Bearer $SALESPERSON_TOKEN")
    
    HOSPITALS_RESPONSE=$(curl -s -X GET "$BASE_URL/hospitals/all" \
      -H "Authorization: Bearer $SALESPERSON_TOKEN")
    
    # Extract first physician and hospital IDs (simplified)
    PHYSICIAN_ID=$(echo "$PHYSICIANS_RESPONSE" | grep -o '"physician_id":"[^"]*' | cut -d'"' -f4 | head -1)
    HOSPITAL_ID=$(echo "$HOSPITALS_RESPONSE" | grep -o '"hospital_id":"[^"]*' | cut -d'"' -f4 | head -1)
    
    if [ ! -z "$PHYSICIAN_ID" ] && [ ! -z "$HOSPITAL_ID" ]; then
        # Create survey form as SalesPerson
        SURVEY_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/surveyForms/create" \
          -H "$CONTENT_TYPE" \
          -H "Authorization: Bearer $SALESPERSON_TOKEN" \
          -d "{
            \"physician_id\": \"$PHYSICIAN_ID\",
            \"hospital_id\": \"$HOSPITAL_ID\",
            \"no_of_patients_in_month\": 50,
            \"status\": \"draft\"
          }")
        
        HTTP_STATUS=$(echo $SURVEY_RESPONSE | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
        if [ "$HTTP_STATUS" = "201" ]; then
            RESPONSE_BODY=$(echo $SURVEY_RESPONSE | sed -e 's/HTTPSTATUS\:.*//g')
            SURVEY_ID=$(extract_json_value "$RESPONSE_BODY" "id")
            
            echo -e "${BLUE}Created survey form with ID: $SURVEY_ID${NC}"
            
            # Test that SalesPerson can access their own survey
            test_permission "SalesPerson - Access Own Survey" "GET" "/surveyForms/$SURVEY_ID" "$SALESPERSON_TOKEN" "" "200"
            
            # Test that SuperAdmin can access any survey
            test_permission "SuperAdmin - Access Any Survey" "GET" "/surveyForms/$SURVEY_ID" "$SUPERADMIN_TOKEN" "" "200"
        fi
    fi
fi

echo -e "${YELLOW}=== Permission Boundary Testing Complete ===${NC}"
echo ""
echo "Summary:"
echo "- SuperAdmin should have access to all endpoints"
echo "- SalesPerson should have limited access (physicians, hospitals, own surveys)"
echo "- SalesPerson should be denied access to user management"
echo "- Unauthenticated requests should be rejected with 401"
echo "- Unauthorized requests should be rejected with 403"