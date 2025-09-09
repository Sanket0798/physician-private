/**
 * Approval Workflow Test
 * Tests all approval workflows in the system
 */

const axios = require('axios');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000/api';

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

// Get authentication tokens
async function getAuthTokens() {
  console.log('🔐 Getting authentication tokens...');
  
  // SuperAdmin login
  const adminLogin = await makeRequest('POST', '/auth/login', {
    email: 'admin@medicalsystem.com',
    password: 'admin123'
  });
  
  if (!adminLogin.success) {
    throw new Error('Failed to login as SuperAdmin');
  }
  
  const superAdminToken = adminLogin.data.data.token;
  
  // Create and approve a SalesPerson for testing
  const salesEmail = `approval_test_${Date.now()}@test.com`;
  
  // Register SalesPerson
  const salesRegister = await makeRequest('POST', '/auth/register', {
    email: salesEmail,
    password: 'sales123',
    firstName: 'Approval',
    lastName: 'Tester'
  });
  
  if (!salesRegister.success) {
    throw new Error(`Failed to register SalesPerson: ${JSON.stringify(salesRegister.error)}`);
  }
  
  console.log('✅ SalesPerson registration successful');
  
  // Get pending users and approve
  const pendingUsers = await makeRequest('GET', '/users/all', null, superAdminToken);
  
  if (!pendingUsers.success) {
    throw new Error(`Failed to get users: ${JSON.stringify(pendingUsers.error)}`);
  }
  
  // Handle different response structures
  const usersList = pendingUsers.data.data.users || pendingUsers.data.data;
  const pendingUser = usersList.find(u => u.email === salesEmail);
  
  if (!pendingUser) {
    console.log('Available users:', usersList);
    throw new Error('Pending user not found');
  }
  
  console.log('Found pending user:', pendingUser);
  
  // Approve the user
  const approval = await makeRequest('POST', '/users/approve', {
    user_id: pendingUser.user_id
  }, superAdminToken);
  
  if (!approval.success) {
    console.log('Approval failed:', approval);
    throw new Error(`Failed to approve SalesPerson: ${JSON.stringify(approval.error)}`);
  }
  
  // Login as approved SalesPerson
  const salesLogin = await makeRequest('POST', '/auth/login', {
    email: salesEmail,
    password: 'sales123'
  });
  
  if (!salesLogin.success) {
    throw new Error('Failed to login as approved SalesPerson');
  }
  
  const salesPersonToken = salesLogin.data.data.token;
  
  console.log('✅ Authentication tokens obtained');
  
  return {
    superAdminToken,
    salesPersonToken,
    salesPersonId: pendingUser.user_id
  };
}

// Test User Approval Workflow
async function testUserApprovalWorkflow(tokens) {
  console.log('\n=== Testing User Approval Workflow ===');
  
  try {
    // Create a new user registration
    const newUserEmail = `workflow_user_${Date.now()}@test.com`;
    
    console.log('1. Creating new user registration...');
    const registration = await makeRequest('POST', '/auth/register', {
      email: newUserEmail,
      password: 'newuser123',
      firstName: 'Workflow',
      lastName: 'User'
    });
    
    if (!registration.success) {
      throw new Error('User registration failed');
    }
    
    console.log('✅ User registration created (pending approval)');
    
    // Verify user is in pending state
    console.log('2. Verifying user is in pending state...');
    const allUsers = await makeRequest('GET', '/users/all', null, tokens.superAdminToken);
    const usersList = allUsers.data.data.users || allUsers.data.data;
    const pendingUser = usersList.find(u => u.email === newUserEmail);
    
    if (!pendingUser || pendingUser.isActive) {
      throw new Error('User should be in pending state');
    }
    
    console.log('✅ User is correctly in pending state');
    
    // Approve the user
    console.log('3. Approving the user...');
    const approval = await makeRequest('POST', '/users/approve', {
      user_id: pendingUser.user_id
    }, tokens.superAdminToken);
    
    if (!approval.success) {
      throw new Error('User approval failed');
    }
    
    console.log('✅ User approved successfully');
    
    // Verify user can now login
    console.log('4. Verifying approved user can login...');
    const login = await makeRequest('POST', '/auth/login', {
      email: newUserEmail,
      password: 'newuser123'
    });
    
    if (!login.success) {
      throw new Error('Approved user should be able to login');
    }
    
    console.log('✅ Approved user can login successfully');
    
    return true;
  } catch (error) {
    console.error('❌ User approval workflow test failed:', error.message);
    return false;
  }
}

// Test Physician Approval Workflow
async function testPhysicianApprovalWorkflow(tokens) {
  console.log('\n=== Testing Physician Approval Workflow ===');
  
  try {
    // Create physician by SalesPerson (should require approval)
    console.log('1. Creating physician by SalesPerson...');
    const physicianData = {
      name: `Dr. Approval Test ${Date.now()}`,
      specialty: 'Test Specialty',
      email: `physician_${Date.now()}@test.com`,
      phone: '1234567890'
    };
    
    const physicianCreation = await makeRequest('POST', '/physicians/create', physicianData, tokens.salesPersonToken);
    
    if (!physicianCreation.success) {
      throw new Error('Physician creation failed');
    }
    
    const physicianId = physicianCreation.data.data.physician_id;
    console.log('✅ Physician created by SalesPerson (pending approval)');
    
    // Verify physician is inactive
    console.log('2. Verifying physician is in pending state...');
    const allPhysicians = await makeRequest('GET', '/physicians/all', null, tokens.superAdminToken);
    const pendingPhysician = allPhysicians.data.data.find(p => p.physician_id === physicianId);
    
    if (!pendingPhysician || pendingPhysician.isActive) {
      throw new Error('Physician should be in pending state');
    }
    
    console.log('✅ Physician is correctly in pending state');
    
    // Approve the physician
    console.log('3. Approving the physician...');
    const approval = await makeRequest('PUT', `/physicians/${physicianId}/approve`, null, tokens.superAdminToken);
    
    if (!approval.success) {
      throw new Error('Physician approval failed');
    }
    
    console.log('✅ Physician approved successfully');
    
    // Verify physician is now active
    console.log('4. Verifying physician is now active...');
    const updatedPhysicians = await makeRequest('GET', '/physicians/all', null, tokens.superAdminToken);
    const activePhysician = updatedPhysicians.data.data.find(p => p.physician_id === physicianId);
    
    if (!activePhysician || !activePhysician.isActive) {
      throw new Error('Physician should be active after approval');
    }
    
    console.log('✅ Physician is now active');
    
    // Test SuperAdmin direct creation (should be auto-approved)
    console.log('5. Testing SuperAdmin direct physician creation...');
    const timestamp = Date.now();
    const adminPhysicianData = {
      name: `Dr. Admin Direct ${timestamp}`,
      specialty: 'Admin Specialty',
      email: `admin_physician_${timestamp}@test.com`,
      phone: '9876543210'
    };
    
    const adminPhysicianCreation = await makeRequest('POST', '/physicians/create', adminPhysicianData, tokens.superAdminToken);
    
    console.log('Admin physician creation result:', JSON.stringify(adminPhysicianCreation, null, 2));
    
    if (!adminPhysicianCreation.success) {
      throw new Error(`SuperAdmin physician creation failed: ${JSON.stringify(adminPhysicianCreation.error)}`);
    }
    
    if (!adminPhysicianCreation.data.data.isActive) {
      console.log('Expected auto-approved physician, got:', adminPhysicianCreation.data.data);
      throw new Error('SuperAdmin physician creation should be auto-approved');
    }
    
    console.log('✅ SuperAdmin physician creation is auto-approved');
    
    return true;
  } catch (error) {
    console.error('❌ Physician approval workflow test failed:', error.message);
    return false;
  }
}

// Test Hospital Approval Workflow
async function testHospitalApprovalWorkflow(tokens) {
  console.log('\n=== Testing Hospital Approval Workflow ===');
  
  try {
    // Create hospital by SalesPerson (should require approval)
    console.log('1. Creating hospital by SalesPerson...');
    const hospitalData = {
      name: `Approval Test Hospital ${Date.now()}`,
      address: '123 Test Street',
      city: 'Test City',
      state: 'Test State',
      pincode: '123456',
      email: `hospital_${Date.now()}@test.com`,
      phone: '1111111111'
    };
    
    const hospitalCreation = await makeRequest('POST', '/hospitals/create', hospitalData, tokens.salesPersonToken);
    
    if (!hospitalCreation.success) {
      throw new Error('Hospital creation failed');
    }
    
    const hospitalId = hospitalCreation.data.data.hospital_id;
    console.log('✅ Hospital created by SalesPerson (pending approval)');
    
    // Verify hospital is inactive
    console.log('2. Verifying hospital is in pending state...');
    const allHospitals = await makeRequest('GET', '/hospitals/all', null, tokens.superAdminToken);
    const pendingHospital = allHospitals.data.data.find(h => h.hospital_id === hospitalId);
    
    if (!pendingHospital || pendingHospital.isActive) {
      throw new Error('Hospital should be in pending state');
    }
    
    console.log('✅ Hospital is correctly in pending state');
    
    // Approve the hospital
    console.log('3. Approving the hospital...');
    const approval = await makeRequest('PUT', `/hospitals/${hospitalId}/approve`, null, tokens.superAdminToken);
    
    if (!approval.success) {
      throw new Error('Hospital approval failed');
    }
    
    console.log('✅ Hospital approved successfully');
    
    // Verify hospital is now active
    console.log('4. Verifying hospital is now active...');
    const updatedHospitals = await makeRequest('GET', '/hospitals/all', null, tokens.superAdminToken);
    const activeHospital = updatedHospitals.data.data.find(h => h.hospital_id === hospitalId);
    
    if (!activeHospital || !activeHospital.isActive) {
      throw new Error('Hospital should be active after approval');
    }
    
    console.log('✅ Hospital is now active');
    
    // Test SuperAdmin direct creation (should be auto-approved)
    console.log('5. Testing SuperAdmin direct hospital creation...');
    const adminHospitalData = {
      name: `Admin Direct Hospital ${Date.now()}`,
      address: '456 Admin Avenue',
      city: 'Admin City',
      state: 'Admin State',
      pincode: '654321',
      email: `admin_hospital_${Date.now()}@test.com`,
      phone: '2222222222'
    };
    
    const adminHospitalCreation = await makeRequest('POST', '/hospitals/create', adminHospitalData, tokens.superAdminToken);
    
    if (!adminHospitalCreation.success || !adminHospitalCreation.data.data.isActive) {
      throw new Error('SuperAdmin hospital creation should be auto-approved');
    }
    
    console.log('✅ SuperAdmin hospital creation is auto-approved');
    
    return true;
  } catch (error) {
    console.error('❌ Hospital approval workflow test failed:', error.message);
    return false;
  }
}

// Main test runner
async function runApprovalWorkflowTests() {
  console.log('🔄 Starting Approval Workflow Tests');
  console.log('====================================');
  
  try {
    // Get authentication tokens
    const tokens = await getAuthTokens();
    
    // Run all approval workflow tests
    const testResults = {
      userApproval: await testUserApprovalWorkflow(tokens),
      physicianApproval: await testPhysicianApprovalWorkflow(tokens),
      hospitalApproval: await testHospitalApprovalWorkflow(tokens)
    };
    
    // Summary
    console.log('\n📊 Approval Workflow Test Results');
    console.log('==================================');
    
    const passedTests = Object.values(testResults).filter(result => result).length;
    const totalTests = Object.keys(testResults).length;
    
    Object.entries(testResults).forEach(([test, passed]) => {
      console.log(`${passed ? '✅' : '❌'} ${test}: ${passed ? 'PASSED' : 'FAILED'}`);
    });
    
    console.log(`\n🎯 Overall Result: ${passedTests}/${totalTests} approval workflow tests passed`);
    
    if (passedTests === totalTests) {
      console.log('🎉 All approval workflows are working correctly!');
      return true;
    } else {
      console.log('⚠️  Some approval workflow tests failed.');
      return false;
    }
    
  } catch (error) {
    console.error('💥 Fatal error during approval workflow testing:', error.message);
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

// Export for use in other scripts
module.exports = {
  runApprovalWorkflowTests
};

// Run tests if called directly
if (require.main === module) {
  runApprovalWorkflowTests()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Test runner error:', error);
      process.exit(1);
    });
}