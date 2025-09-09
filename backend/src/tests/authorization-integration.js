const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { requirePermission, requireSuperAdmin, requireSalesPerson } = require('../middleware/authorization');
const { generateToken } = require('../utils/jwtUtils');
const { ROLES } = require('../config/constants');

// Create a test server
const createTestServer = () => {
  const app = express();
  app.use(express.json());
  
  // Test routes for different permissions
  app.get('/api/users', authenticateToken, requirePermission('users.getAll'), (req, res) => {
    res.json({ success: true, message: 'Users retrieved successfully', data: [] });
  });
  
  app.post('/api/users', authenticateToken, requirePermission('users.create'), (req, res) => {
    res.json({ success: true, message: 'User created successfully' });
  });
  
  app.get('/api/physicians', authenticateToken, requirePermission('physicians.getAll'), (req, res) => {
    res.json({ success: true, message: 'Physicians retrieved successfully', data: [] });
  });
  
  app.post('/api/physicians', authenticateToken, requirePermission('physicians.create'), (req, res) => {
    res.json({ success: true, message: 'Physician created successfully' });
  });
  
  app.post('/api/physicians/approve', authenticateToken, requirePermission('physicians.approve'), (req, res) => {
    res.json({ success: true, message: 'Physician approved successfully' });
  });
  
  app.post('/api/surveyforms', authenticateToken, requirePermission('surveyForms.create'), (req, res) => {
    res.json({ success: true, message: 'Survey form created successfully' });
  });
  
  app.get('/api/admin-only', authenticateToken, requireSuperAdmin, (req, res) => {
    res.json({ success: true, message: 'Admin-only endpoint accessed' });
  });
  
  app.get('/api/sales-or-admin', authenticateToken, requireSalesPerson, (req, res) => {
    res.json({ success: true, message: 'Sales or admin endpoint accessed' });
  });
  
  return app;
};

// Test data
const superAdminUser = {
  user_id: 'super-admin-id',
  email: 'admin@test.com',
  role: ROLES.SUPER_ADMIN
};

const salesPersonUser = {
  user_id: 'sales-person-id',
  email: 'sales@test.com',
  role: ROLES.SALES_PERSON
};

// Generate tokens
const superAdminToken = generateToken(superAdminUser);
const salesPersonToken = generateToken(salesPersonUser);

console.log('🚀 Starting Authorization Integration Tests...\n');

// Start test server
const app = createTestServer();
const server = app.listen(0, () => {
  const port = server.address().port;
  console.log(`Test server running on port ${port}\n`);
  
  runTests(port);
});

async function runTests(port) {
  const baseUrl = `http://localhost:${port}`;
  
  // Test 1: SuperAdmin accessing users endpoint
  console.log('Test 1: SuperAdmin accessing /api/users');
  try {
    const response = await fetch(`${baseUrl}/api/users`, {
      headers: { 'Authorization': `Bearer ${superAdminToken}` }
    });
    const data = await response.json();
    
    if (response.status === 200 && data.success) {
      console.log('✅ PASS: SuperAdmin can access users endpoint');
    } else {
      console.log('❌ FAIL: SuperAdmin should access users endpoint');
    }
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  // Test 2: SalesPerson accessing users endpoint (should fail)
  console.log('\nTest 2: SalesPerson accessing /api/users');
  try {
    const response = await fetch(`${baseUrl}/api/users`, {
      headers: { 'Authorization': `Bearer ${salesPersonToken}` }
    });
    const data = await response.json();
    
    if (response.status === 403 && !data.success) {
      console.log('✅ PASS: SalesPerson correctly denied access to users endpoint');
    } else {
      console.log('❌ FAIL: SalesPerson should be denied access to users endpoint');
    }
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  // Test 3: SalesPerson accessing physicians endpoint
  console.log('\nTest 3: SalesPerson accessing /api/physicians');
  try {
    const response = await fetch(`${baseUrl}/api/physicians`, {
      headers: { 'Authorization': `Bearer ${salesPersonToken}` }
    });
    const data = await response.json();
    
    if (response.status === 200 && data.success) {
      console.log('✅ PASS: SalesPerson can access physicians endpoint');
    } else {
      console.log('❌ FAIL: SalesPerson should access physicians endpoint');
    }
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  // Test 4: SalesPerson creating survey form
  console.log('\nTest 4: SalesPerson creating survey form');
  try {
    const response = await fetch(`${baseUrl}/api/surveyforms`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${salesPersonToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ test: 'data' })
    });
    const data = await response.json();
    
    if (response.status === 200 && data.success) {
      console.log('✅ PASS: SalesPerson can create survey forms');
    } else {
      console.log('❌ FAIL: SalesPerson should be able to create survey forms');
    }
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  // Test 5: SuperAdmin creating survey form (should fail)
  console.log('\nTest 5: SuperAdmin creating survey form');
  try {
    const response = await fetch(`${baseUrl}/api/surveyforms`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${superAdminToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ test: 'data' })
    });
    const data = await response.json();
    
    if (response.status === 403 && !data.success) {
      console.log('✅ PASS: SuperAdmin correctly denied access to survey form creation');
    } else {
      console.log('❌ FAIL: SuperAdmin should be denied access to survey form creation');
    }
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  // Test 6: No token provided
  console.log('\nTest 6: No authentication token provided');
  try {
    const response = await fetch(`${baseUrl}/api/users`);
    const data = await response.json();
    
    if (response.status === 401 && !data.success) {
      console.log('✅ PASS: Request without token correctly rejected');
    } else {
      console.log('❌ FAIL: Request without token should be rejected');
    }
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  // Test 7: Invalid token
  console.log('\nTest 7: Invalid authentication token');
  try {
    const response = await fetch(`${baseUrl}/api/users`, {
      headers: { 'Authorization': 'Bearer invalid-token' }
    });
    const data = await response.json();
    
    if (response.status === 401 && !data.success) {
      console.log('✅ PASS: Request with invalid token correctly rejected');
    } else {
      console.log('❌ FAIL: Request with invalid token should be rejected');
    }
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  console.log('\n🏁 Authorization Integration Tests Complete!');
  
  // Close server
  server.close(() => {
    console.log('Test server closed');
    process.exit(0);
  });
}