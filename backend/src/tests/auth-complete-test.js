const request = require('supertest');
const app = require('../app');
const prisma = require('../config/database');
const { hashPassword } = require('../utils/passwordUtils');

// Complete authentication test including successful login
async function testCompleteAuthFlow() {
  console.log('Testing Complete Authentication Flow...\n');
  
  try {
    // Clean up any existing test users
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['testuser@example.com', 'activeuser@example.com']
        }
      }
    });
    
    // Test 1: Register a new user
    console.log('1. Testing user registration...');
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'testuser@example.com',
        firstName: 'Test',
        lastName: 'User',
        password: 'password123'
      })
      .expect(201);
    
    console.log('✓ User registration successful');
    
    // Test 2: Create an active user for login testing
    console.log('2. Creating active user for login testing...');
    const hashedPassword = await hashPassword('activepassword123');
    const activeUser = await prisma.user.create({
      data: {
        email: 'activeuser@example.com',
        name: 'Active User',
        password: hashedPassword,
        role: 'SalesPerson',
        isActive: true
      }
    });
    console.log('✓ Active user created');
    
    // Test 3: Test successful login
    console.log('3. Testing successful login...');
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'activeuser@example.com',
        password: 'activepassword123'
      })
      .expect(200);
    
    console.log('✓ Login successful');
    console.log('Token received:', loginResponse.body.data.token ? 'Yes' : 'No');
    console.log('User data:', JSON.stringify(loginResponse.body.data.user, null, 2));
    
    // Test 4: Test checkEmail with existing emails
    console.log('4. Testing checkEmail with registered user...');
    const checkEmailResponse = await request(app)
      .get('/api/auth/checkEmail?email=testuser@example.com')
      .expect(200);
    
    console.log('Inactive user exists:', checkEmailResponse.body.data.exists);
    console.log('Inactive user active:', checkEmailResponse.body.data.isActive);
    
    const checkActiveEmailResponse = await request(app)
      .get('/api/auth/checkEmail?email=activeuser@example.com')
      .expect(200);
    
    console.log('Active user exists:', checkActiveEmailResponse.body.data.exists);
    console.log('Active user active:', checkActiveEmailResponse.body.data.isActive);
    console.log('✓ checkEmail working correctly');
    
    // Test 5: Test validation errors
    console.log('5. Testing validation errors...');
    
    // Missing fields
    const missingFieldsResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'incomplete@example.com'
      })
      .expect(400);
    
    console.log('✓ Missing fields validation working');
    
    // Invalid email format
    const invalidEmailResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'invalid-email',
        firstName: 'Test',
        lastName: 'User',
        password: 'password123'
      })
      .expect(400);
    
    console.log('✓ Invalid email validation working');
    
    // Short password
    const shortPasswordResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'shortpass@example.com',
        firstName: 'Test',
        lastName: 'User',
        password: '123'
      })
      .expect(400);
    
    console.log('✓ Short password validation working');
    
    // Duplicate email
    const duplicateEmailResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'testuser@example.com',
        firstName: 'Duplicate',
        lastName: 'User',
        password: 'password123'
      })
      .expect(409);
    
    console.log('✓ Duplicate email validation working');
    
    console.log('\nAll authentication tests passed! ✅');
    
    // Clean up test users
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['testuser@example.com', 'activeuser@example.com']
        }
      }
    });
    console.log('✓ Test cleanup completed');
    
  } catch (error) {
    console.error('Test failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testCompleteAuthFlow().then(() => {
    console.log('\nComplete authentication test finished successfully!');
    process.exit(0);
  }).catch((error) => {
    console.error('Test failed:', error);
    process.exit(1);
  });
}

module.exports = { testCompleteAuthFlow };