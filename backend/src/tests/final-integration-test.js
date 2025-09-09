/**
 * Final Integration Test Suite
 * Tests complete user workflows and system integration
 */

const axios = require('axios');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000/api';

// Test data storage
let testData = {
  superAdminToken: null,
  salesPersonToken: null,
  testUsers: {},
  testPhysicians: {},
  testHospitals: {},
  testSurveys: {}
};

// Helper function to make authenticated requests
const makeRequest = async (method, endpoint, data = null, token = null) => {
  const config = {
    method,
    url: `${BASE_URL}${endpoint}`,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    },
    ...(data && { data })
  };

  try {
    const response = await axios(config);
    return { success: true, data: response.data, status: response.status };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message,
      status: error.response?.status || 500
    };
  }
};

// Test 1: Authentication Flow
async function testAuthenticationFlow() {
  console.log('\n=== Testing Authentication Flow ===');
  
  try {
    // Test SuperAdmin login
    console.log('1. Testing SuperAdmin login...');
    const adminLogin = await makeRequest('POST', '/auth/login', {
      email: 'admin@medicalsystem.com',
      password: 'admin123'
    });
    
    if (!adminLogin.success) {
      throw new Error(`SuperAdmin login failed: ${JSON.stringify(adminLogin.error)}`);
    }
    
    testData.superAdminToken = adminLogin.data.data.token;
    console.log('✓ SuperAdmin login successful');
    
    // Test SalesPerson registration flow
    console.log('2. Testing SalesPerson registration...');
    const salesEmail = `sales_${Date.now()}@test.com`;
    
    // First attempt should trigger registration
    const salesRegister = await makeRequest('POST', '/auth/login', {
      email: salesEmail,
      password: 'sales123',
      firstName: 'Test',
      lastName: 'SalesPerson'
    });
    
    if (salesRegister.success) {
      console.log('✓ SalesPerson registration initiated');
      
      // Get pending users and approve
      const pendingUsers = await makeRequest('GET', '/users/all', null, testData.superAdminToken);
      const pendingUser = pendingUsers.data.data.find(u => u.email === salesEmail);
      
      if (pendingUser) {
        const approval = await makeRequest('POST', '/users/approve', {
          userId: pendingUser.user_id
        }, testData.superAdminToken);
        
        if (approval.success) {
          console.log('✓ SalesPerson approved by SuperAdmin');
          
          // Now login as approved SalesPerson
          const salesLogin = await makeRequest('POST', '/auth/login', {
            email: salesEmail,
            password: 'sales123'
          });
          
          if (salesLogin.success) {
            testData.salesPersonToken = salesLogin.data.data.token;
            testData.testUsers.salesPerson = { email: salesEmail, id: pendingUser.user_id };
            console.log('✓ SalesPerson login successful after approval');
          }
        }
      }
    }
    
    return true;
  } catch (error) {
    console.error('❌ Authentication flow test failed:', error.message);
    return false;
  }
}

// Test 2: User Management Workflow
async function testUserManagementWorkflow() {
  console.log('\n=== Testing User Management Workflow ===');
  
  try {
    // Test user creation by SuperAdmin
    console.log('1. Testing user creation by SuperAdmin...');
    const newUserEmail = `newuser_${Date.now()}@test.com`;
    
    const userCreation = await makeRequest('POST', '/users/create', {
      email: newUserEmail,
      name: 'Test User',
      role: 'SalesPerson',
      password: 'testpass123'
    }, testData.superAdminToken);
    
    if (userCreation.success) {
      testData.testUsers.createdUser = userCreation.data.data;
      console.log('✓ User created successfully by SuperAdmin');
    } else {
      throw new Error(`User creation failed: ${JSON.stringify(userCreation.error)}`);
    }
    
    // Test viewing all users
    console.log('2. Testing view all users...');
    const allUsers = await makeRequest('GET', '/users/all', null, testData.superAdminToken);
    
    if (allUsers.success && allUsers.data.data && allUsers.data.data.users) {
      console.log(`✓ Retrieved ${allUsers.data.data.users.length} users`);
    } else if (allUsers.success && Array.isArray(allUsers.data.data)) {
      console.log(`✓ Retrieved ${allUsers.data.data.length} users`);
    } else {
      console.log('❌ User retrieval failed:', allUsers);
      throw new Error(`Failed to retrieve users: ${JSON.stringify(allUsers.error)}`);
    }
    
    return true;
  } catch (error) {
    console.error('❌ User management workflow test failed:', error.message);
    return false;
  }
}

// Test 3: Physician Management Workflow
async function testPhysicianManagementWorkflow() {
  console.log('\n=== Testing Physician Management Workflow ===');
  
  try {
    // Test physician creation by SuperAdmin (immediate approval)
    console.log('1. Testing physician creation by SuperAdmin...');
    const adminPhysician = await makeRequest('POST', '/physicians/create', {
      name: 'Dr. Admin Created',
      specialty: 'Cardiology',
      email: `admin.physician.${Date.now()}@test.com`,
      phone: '1234567890'
    }, testData.superAdminToken);
    
    if (adminPhysician.success) {
      testData.testPhysicians.adminCreated = adminPhysician.data.data;
      console.log('✓ Physician created by SuperAdmin (auto-approved)');
      console.log('  Physician ID:', adminPhysician.data.data.physician_id);
    } else {
      throw new Error(`Physician creation failed: ${JSON.stringify(adminPhysician.error)}`);
    }
    
    // Test physician creation by SalesPerson (requires approval)
    console.log('2. Testing physician creation by SalesPerson...');
    const salesPhysician = await makeRequest('POST', '/physicians/create', {
      name: 'Dr. Sales Created',
      specialty: 'Neurology',
      email: `sales.physician.${Date.now()}@test.com`,
      phone: '0987654321'
    }, testData.salesPersonToken);
    
    if (salesPhysician.success) {
      testData.testPhysicians.salesCreated = salesPhysician.data.data;
      console.log('✓ Physician created by SalesPerson (pending approval)');
      
      // Test approval by SuperAdmin
      console.log('3. Testing physician approval...');
      const approval = await makeRequest('POST', '/physicians/approve', {
        physicianId: salesPhysician.data.data.physician_id
      }, testData.superAdminToken);
      
      if (approval.success) {
        console.log('✓ Physician approved by SuperAdmin');
      }
    }
    
    // Test viewing all physicians
    console.log('4. Testing view all physicians...');
    const allPhysicians = await makeRequest('GET', '/physicians/all', null, testData.superAdminToken);
    
    if (allPhysicians.success) {
      console.log(`✓ Retrieved ${allPhysicians.data.data.length} physicians`);
    }
    
    return true;
  } catch (error) {
    console.error('❌ Physician management workflow test failed:', error.message);
    return false;
  }
}

// Test 4: Hospital Management Workflow
async function testHospitalManagementWorkflow() {
  console.log('\n=== Testing Hospital Management Workflow ===');
  
  try {
    // Test hospital creation by SuperAdmin
    console.log('1. Testing hospital creation by SuperAdmin...');
    const adminHospital = await makeRequest('POST', '/hospitals/create', {
      name: 'Admin General Hospital',
      address: '123 Admin Street',
      city: 'Admin City',
      state: 'Admin State',
      pincode: '123456',
      email: `admin.hospital.${Date.now()}@test.com`,
      phone: '1111111111'
    }, testData.superAdminToken);
    
    if (adminHospital.success) {
      testData.testHospitals.adminCreated = adminHospital.data.data;
      console.log('✓ Hospital created by SuperAdmin (auto-approved)');
      console.log('  Hospital ID:', adminHospital.data.data.hospital_id);
    } else {
      throw new Error(`Hospital creation failed: ${JSON.stringify(adminHospital.error)}`);
    }
    
    // Test hospital creation by SalesPerson
    console.log('2. Testing hospital creation by SalesPerson...');
    const salesHospital = await makeRequest('POST', '/hospitals/create', {
      name: 'Sales Medical Center',
      address: '456 Sales Avenue',
      city: 'Sales City',
      state: 'Sales State',
      pincode: '654321',
      email: `sales.hospital.${Date.now()}@test.com`,
      phone: '2222222222'
    }, testData.salesPersonToken);
    
    if (salesHospital.success) {
      testData.testHospitals.salesCreated = salesHospital.data.data;
      console.log('✓ Hospital created by SalesPerson (pending approval)');
      
      // Test approval by SuperAdmin
      console.log('3. Testing hospital approval...');
      const approval = await makeRequest('POST', '/hospitals/approve', {
        hospitalId: salesHospital.data.data.hospital_id
      }, testData.superAdminToken);
      
      if (approval.success) {
        console.log('✓ Hospital approved by SuperAdmin');
      }
    }
    
    return true;
  } catch (error) {
    console.error('❌ Hospital management workflow test failed:', error.message);
    return false;
  }
}

// Test 5: Survey Form Management Workflow
async function testSurveyFormWorkflow() {
  console.log('\n=== Testing Survey Form Workflow ===');
  
  try {
    // Ensure we have physician and hospital data
    console.log('Debug - testData.testPhysicians:', testData.testPhysicians);
    console.log('Debug - testData.testHospitals:', testData.testHospitals);
    
    if (!testData.testPhysicians.adminCreated || !testData.testHospitals.adminCreated) {
      throw new Error('Required physician and hospital data not available for survey testing');
    }
    
    // Create a survey form as draft
    console.log('1. Testing survey form creation (draft)...');
    const draftSurvey = await makeRequest('POST', '/surveyForms/create', {
      physician_id: testData.testPhysicians.adminCreated.physician_id,
      hospital_id: testData.testHospitals.adminCreated.hospital_id,
      no_of_patients_in_month: 100,
      no_of_bmt_patients: 25,
      no_of_aml_patients: 15,
      no_of_all_patients: 10,
      no_of_cml_patients: 8,
      no_of_cll_patients: 5,
      status: 'draft'
    }, testData.salesPersonToken);
    
    if (draftSurvey.success) {
      testData.testSurveys.draft = draftSurvey.data.data;
      console.log('✓ Survey form created as draft');
    }
    
    // Submit the survey form
    console.log('2. Testing survey form submission...');
    const submittedSurvey = await makeRequest('POST', '/surveyForms/create', {
      physician_id: testData.testPhysicians.adminCreated.physician_id,
      hospital_id: testData.testHospitals.adminCreated.hospital_id,
      no_of_patients_in_month: 150,
      no_of_bmt_patients: 35,
      no_of_aml_patients: 20,
      no_of_all_patients: 15,
      no_of_cml_patients: 12,
      no_of_cll_patients: 8,
      status: 'submitted'
    }, testData.salesPersonToken);
    
    if (submittedSurvey.success) {
      testData.testSurveys.submitted = submittedSurvey.data.data;
      console.log('✓ Survey form submitted successfully');
    }
    
    // Test viewing surveys by SalesPerson
    console.log('3. Testing survey form retrieval by SalesPerson...');
    const salesSurveys = await makeRequest('GET', '/surveyForms/all', null, testData.salesPersonToken);
    
    if (salesSurveys.success) {
      console.log(`✓ SalesPerson can view ${salesSurveys.data.data.length} surveys`);
    }
    
    // Test viewing all surveys by SuperAdmin
    console.log('4. Testing survey form retrieval by SuperAdmin...');
    const allSurveys = await makeRequest('GET', '/surveyForms/all', null, testData.superAdminToken);
    
    if (allSurveys.success) {
      console.log(`✓ SuperAdmin can view ${allSurveys.data.data.length} surveys`);
    }
    
    return true;
  } catch (error) {
    console.error('❌ Survey form workflow test failed:', error.message);
    return false;
  }
}

// Test 6: Role-Based Access Control
async function testRoleBasedAccessControl() {
  console.log('\n=== Testing Role-Based Access Control ===');
  
  try {
    // Test SalesPerson trying to access SuperAdmin endpoints
    console.log('1. Testing unauthorized access (SalesPerson -> SuperAdmin endpoints)...');
    
    const unauthorizedUserCreate = await makeRequest('POST', '/users/create', {
      email: 'unauthorized@test.com',
      name: 'Unauthorized User',
      role: 'SalesPerson',
      password: 'test123'
    }, testData.salesPersonToken);
    
    if (!unauthorizedUserCreate.success && (unauthorizedUserCreate.status === 403 || unauthorizedUserCreate.status === 401)) {
      console.log('✓ SalesPerson correctly denied access to user creation');
    } else {
      console.log('⚠️  Unexpected response for unauthorized user creation:', unauthorizedUserCreate);
      throw new Error('SalesPerson should not be able to create users');
    }
    
    const unauthorizedUserApproval = await makeRequest('POST', '/users/approve', {
      userId: 'test-id'
    }, testData.salesPersonToken);
    
    if (!unauthorizedUserApproval.success && (unauthorizedUserApproval.status === 403 || unauthorizedUserApproval.status === 401)) {
      console.log('✓ SalesPerson correctly denied access to user approval');
    }
    
    // Test accessing endpoints without authentication
    console.log('2. Testing unauthenticated access...');
    const unauthenticatedAccess = await makeRequest('GET', '/users/all');
    
    if (!unauthenticatedAccess.success && unauthenticatedAccess.status === 401) {
      console.log('✓ Unauthenticated access correctly denied');
    } else {
      console.log('⚠️  Unexpected response for unauthenticated access:', unauthenticatedAccess);
    }
    
    return true;
  } catch (error) {
    console.error('❌ Role-based access control test failed:', error.message);
    return false;
  }
}

// Test 7: Data Validation
async function testDataValidation() {
  console.log('\n=== Testing Data Validation ===');
  
  try {
    // Test invalid email format
    console.log('1. Testing invalid email validation...');
    const invalidEmail = await makeRequest('POST', '/auth/login', {
      email: 'invalid-email',
      password: 'test123'
    });
    
    if (!invalidEmail.success) {
      console.log('✓ Invalid email format correctly rejected');
    }
    
    // Test missing required fields
    console.log('2. Testing missing required fields...');
    const missingFields = await makeRequest('POST', '/physicians/create', {
      name: 'Dr. Incomplete'
      // Missing specialty
    }, testData.superAdminToken);
    
    if (!missingFields.success) {
      console.log('✓ Missing required fields correctly rejected');
    }
    
    return true;
  } catch (error) {
    console.error('❌ Data validation test failed:', error.message);
    return false;
  }
}

// Main test runner
async function runFinalIntegrationTests() {
  console.log('🚀 Starting Final Integration Tests');
  console.log('=====================================');
  
  const testResults = {
    authentication: false,
    userManagement: false,
    physicianManagement: false,
    hospitalManagement: false,
    surveyFormWorkflow: false,
    roleBasedAccess: false,
    dataValidation: false
  };
  
  try {
    // Run all tests
    testResults.authentication = await testAuthenticationFlow();
    testResults.userManagement = await testUserManagementWorkflow();
    testResults.physicianManagement = await testPhysicianManagementWorkflow();
    testResults.hospitalManagement = await testHospitalManagementWorkflow();
    testResults.surveyFormWorkflow = await testSurveyFormWorkflow();
    testResults.roleBasedAccess = await testRoleBasedAccessControl();
    testResults.dataValidation = await testDataValidation();
    
    // Summary
    console.log('\n📊 Test Results Summary');
    console.log('=======================');
    
    const passedTests = Object.values(testResults).filter(result => result).length;
    const totalTests = Object.keys(testResults).length;
    
    Object.entries(testResults).forEach(([test, passed]) => {
      console.log(`${passed ? '✅' : '❌'} ${test}: ${passed ? 'PASSED' : 'FAILED'}`);
    });
    
    console.log(`\n🎯 Overall Result: ${passedTests}/${totalTests} tests passed`);
    
    if (passedTests === totalTests) {
      console.log('🎉 All integration tests passed! System is fully integrated and working correctly.');
      return true;
    } else {
      console.log('⚠️  Some tests failed. Please review the errors above.');
      return false;
    }
    
  } catch (error) {
    console.error('💥 Fatal error during integration testing:', error.message);
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

// Export for use in other scripts
module.exports = {
  runFinalIntegrationTests,
  testData
};

// Run tests if called directly
if (require.main === module) {
  runFinalIntegrationTests()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Test runner error:', error);
      process.exit(1);
    });
}