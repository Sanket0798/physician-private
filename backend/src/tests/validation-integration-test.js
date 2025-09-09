/**
 * Integration test for validation middleware
 * This script tests validation with actual HTTP requests
 */

const http = require('http');
const { generateToken } = require('../utils/jwtUtils');
const { ROLES } = require('../config/constants');

// Test configuration
const BASE_URL = 'http://localhost:3000';
const PORT = 3000;

// Mock user data for testing
const mockSuperAdmin = {
  user_id: '123e4567-e89b-12d3-a456-426614174000',
  email: 'admin@test.com',
  role: ROLES.SUPER_ADMIN
};

const mockSalesPerson = {
  user_id: '123e4567-e89b-12d3-a456-426614174001',
  email: 'sales@test.com',
  role: ROLES.SALES_PERSON
};

// Generate test tokens
const superAdminToken = generateToken(mockSuperAdmin);
const salesPersonToken = generateToken(mockSalesPerson);

/**
 * Make HTTP request
 */
function makeRequest(method, path, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: PORT,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const parsedBody = JSON.parse(body);
          resolve({
            statusCode: res.statusCode,
            body: parsedBody
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            body: body
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

/**
 * Test validation scenarios
 */
async function runValidationTests() {
  console.log('=== Validation Integration Tests ===\n');

  const tests = [
    {
      name: 'Auth - Invalid email format in checkEmail',
      request: () => makeRequest('GET', '/auth/checkEmail?email=invalid-email'),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    },
    {
      name: 'Auth - Missing email in checkEmail',
      request: () => makeRequest('GET', '/auth/checkEmail'),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    },
    {
      name: 'Auth - Invalid login data',
      request: () => makeRequest('POST', '/auth/login', {
        email: 'invalid-email',
        password: '123'
      }),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    },
    {
      name: 'Auth - Missing registration fields',
      request: () => makeRequest('POST', '/auth/register', {
        email: 'test@example.com'
      }),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    },
    {
      name: 'User - Invalid user creation data',
      request: () => makeRequest('POST', '/users/create', {
        email: 'invalid-email',
        name: '',
        role: 'InvalidRole',
        password: '123',
        phone: 'invalid-phone'
      }, superAdminToken),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    },
    {
      name: 'User - Invalid UUID in approval',
      request: () => makeRequest('POST', '/users/approve', {
        user_id: 'invalid-uuid'
      }, superAdminToken),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    },
    {
      name: 'Physician - Invalid creation data',
      request: () => makeRequest('POST', '/physicians/create', {
        name: '',
        specialty: '',
        email: 'invalid-email',
        phone: 'invalid-phone'
      }, superAdminToken),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    },
    {
      name: 'Hospital - Invalid creation data',
      request: () => makeRequest('POST', '/hospitals/create', {
        name: '',
        city: '',
        state: '',
        pincode: '12345',
        email: 'invalid-email',
        phone: 'invalid-phone'
      }, superAdminToken),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    },
    {
      name: 'Survey - Missing required fields',
      request: () => makeRequest('POST', '/surveyForms/create', {
        no_of_patients_in_month: 10
      }, salesPersonToken),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    },
    {
      name: 'Survey - Invalid UUIDs',
      request: () => makeRequest('POST', '/surveyForms/create', {
        form_id: 'TEST-001',
        physician_id: 'invalid-uuid',
        hospital_id: 'invalid-uuid',
        no_of_patients_in_month: 10
      }, salesPersonToken),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    },
    {
      name: 'Survey - Invalid percentage values',
      request: () => makeRequest('POST', '/surveyForms/create', {
        form_id: 'TEST-001',
        physician_id: '123e4567-e89b-12d3-a456-426614174000',
        hospital_id: '123e4567-e89b-12d3-a456-426614174001',
        no_of_patients_in_month: 10,
        percentage_of_patients_getting_inj_cyclosporine: 150,
        percentage_of_patients_getting_tab_cyclosporine: -10
      }, salesPersonToken),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    },
    {
      name: 'Survey - Invalid count values',
      request: () => makeRequest('POST', '/surveyForms/create', {
        form_id: 'TEST-001',
        physician_id: '123e4567-e89b-12d3-a456-426614174000',
        hospital_id: '123e4567-e89b-12d3-a456-426614174001',
        no_of_patients_in_month: -5,
        no_of_bmt_patients: 10.5
      }, salesPersonToken),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    },
    {
      name: 'Survey - Completeness validation for submitted form',
      request: () => makeRequest('POST', '/surveyForms/create', {
        form_id: 'TEST-001',
        physician_id: '123e4567-e89b-12d3-a456-426614174000',
        hospital_id: '123e4567-e89b-12d3-a456-426614174001',
        status: 'submitted'
      }, salesPersonToken),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    },
    {
      name: 'Survey - Invalid UUID in retrieval',
      request: () => makeRequest('GET', '/surveyForms/invalid-uuid', null, salesPersonToken),
      expectedStatus: 400,
      expectedError: 'VALIDATION_ERROR'
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      console.log(`Testing: ${test.name}`);
      const response = await test.request();
      
      const statusMatch = response.statusCode === test.expectedStatus;
      const errorMatch = response.body.error && response.body.error.code === test.expectedError;
      
      if (statusMatch && errorMatch) {
        console.log(`  ✓ PASS - Status: ${response.statusCode}, Error: ${response.body.error.code}`);
        passed++;
      } else {
        console.log(`  ✗ FAIL - Expected: ${test.expectedStatus}/${test.expectedError}, Got: ${response.statusCode}/${response.body.error?.code || 'N/A'}`);
        console.log(`    Response: ${JSON.stringify(response.body, null, 2)}`);
        failed++;
      }
    } catch (error) {
      console.log(`  ✗ ERROR - ${error.message}`);
      failed++;
    }
    console.log('');
  }

  console.log(`=== Test Results ===`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total: ${passed + failed}`);
  
  if (failed === 0) {
    console.log('🎉 All validation tests passed!');
  } else {
    console.log('❌ Some validation tests failed. Check the server logs and ensure the server is running.');
  }
}

// Check if server is running before starting tests
function checkServer() {
  return new Promise((resolve) => {
    const req = http.request({
      hostname: 'localhost',
      port: PORT,
      path: '/auth/checkEmail?email=test@example.com',
      method: 'GET'
    }, (res) => {
      resolve(true);
    });

    req.on('error', () => {
      resolve(false);
    });

    req.end();
  });
}

// Main execution
async function main() {
  console.log('Checking if server is running...');
  const serverRunning = await checkServer();
  
  if (!serverRunning) {
    console.log('❌ Server is not running. Please start the server with "npm start" before running tests.');
    process.exit(1);
  }
  
  console.log('✓ Server is running. Starting validation tests...\n');
  await runValidationTests();
}

// Run tests if this file is executed directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = {
  runValidationTests,
  makeRequest,
  superAdminToken,
  salesPersonToken
};