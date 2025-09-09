const request = require('supertest');
const app = require('../app');

// Test the authentication endpoints
async function testAuthEndpoints() {
  console.log('Testing Authentication Endpoints...\n');
  
  try {
    // Test 1: Check email endpoint with non-existing email
    console.log('1. Testing checkEmail with non-existing email...');
    const checkEmailResponse = await request(app)
      .get('/api/auth/checkEmail?email=test@example.com')
      .expect(200);
    
    console.log('Response:', JSON.stringify(checkEmailResponse.body, null, 2));
    console.log('✓ checkEmail endpoint working\n');
    
    // Test 2: Register a new user
    console.log('2. Testing user registration...');
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'testuser@example.com',
        firstName: 'Test',
        lastName: 'User',
        password: 'password123'
      })
      .expect(201);
    
    console.log('Response:', JSON.stringify(registerResponse.body, null, 2));
    console.log('✓ User registration working\n');
    
    // Test 3: Check email with existing email
    console.log('3. Testing checkEmail with existing email...');
    const checkExistingEmailResponse = await request(app)
      .get('/api/auth/checkEmail?email=testuser@example.com')
      .expect(200);
    
    console.log('Response:', JSON.stringify(checkExistingEmailResponse.body, null, 2));
    console.log('✓ checkEmail with existing email working\n');
    
    // Test 4: Try to login with inactive account
    console.log('4. Testing login with inactive account...');
    const loginInactiveResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'testuser@example.com',
        password: 'password123'
      })
      .expect(401);
    
    console.log('Response:', JSON.stringify(loginInactiveResponse.body, null, 2));
    console.log('✓ Login with inactive account properly rejected\n');
    
    // Test 5: Try invalid credentials
    console.log('5. Testing login with invalid credentials...');
    const loginInvalidResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'nonexistent@example.com',
        password: 'wrongpassword'
      })
      .expect(401);
    
    console.log('Response:', JSON.stringify(loginInvalidResponse.body, null, 2));
    console.log('✓ Login with invalid credentials properly rejected\n');
    
    console.log('All authentication endpoint tests passed! ✅');
    
  } catch (error) {
    console.error('Test failed:', error.message);
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testAuthEndpoints().then(() => {
    console.log('\nTest completed successfully!');
    process.exit(0);
  }).catch((error) => {
    console.error('Test failed:', error);
    process.exit(1);
  });
}

module.exports = { testAuthEndpoints };