require('dotenv').config();
const axios = require('axios');

async function testUserRegistration() {
  console.log('🧪 Testing User Registration Process...\n');
  
  const baseURL = 'http://localhost:8080';
  
  // Test user data
  const newUser = {
    email: 'test.user@example.com',
    firstName: 'Test',
    lastName: 'User',
    password: 'TestPassword123!',
    role: 'SalesPerson'
  };

  try {
    console.log('📝 Registering new user...');
    console.log('User data:', {
      email: newUser.email,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      role: newUser.role
    });
    
    const response = await axios.post(`${baseURL}/auth/register`, newUser);
    
    console.log('✅ Registration successful!');
    console.log('Response:', response.data);
    console.log('\n📧 Check your email for:');
    console.log('1. Welcome email sent to:', newUser.email);
    console.log('2. Admin notification sent to: sanket.rathod@immunoact.com');
    
  } catch (error) {
    if (error.response) {
      console.error('❌ Registration failed:', error.response.data);
    } else if (error.code === 'ECONNREFUSED') {
      console.error('❌ Cannot connect to server. Make sure your backend is running on port 8080');
      console.error('Run: npm start or npm run dev');
    } else {
      console.error('❌ Error:', error.message);
    }
  }
}

// Run the test
testUserRegistration();