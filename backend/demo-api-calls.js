const axios = require('axios');

/**
 * Demo script to show API logging in action
 * Run this while the server is running to see beautiful API logs
 */

async function demoApiCalls() {
  console.log('🎬 Demo: API Logging in Action');
  console.log('👀 Watch the server console for beautiful API logs!\n');
  
  const baseURL = 'http://localhost:8080/api';
  
  try {
    // 1. Health check
    console.log('📡 Making health check request...');
    await axios.get(`${baseURL}/health`);
    await sleep(1500);
    
    // 2. Successful login
    console.log('🔐 Making login request...');
    const loginResponse = await axios.post(`${baseURL}/auth/login`, {
      email: 'admin@medicalsystem.com',
      password: 'admin123'
    });
    
    const token = loginResponse.data.data.token;
    await sleep(1500);
    
    // 3. Get users with authentication
    console.log('👥 Getting users list...');
    await axios.get(`${baseURL}/users`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    await sleep(1500);
    
    // 4. Get physicians with query parameters
    console.log('👨‍⚕️ Getting physicians with filters...');
    await axios.get(`${baseURL}/physicians?status=active`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    await sleep(1500);
    
    // 5. Create a new physician (POST with body)
    console.log('➕ Creating new physician...');
    await axios.post(`${baseURL}/physicians`, {
      name: 'Dr. Test Physician',
      specialty: 'Test Specialty',
      email: 'test.physician@demo.com',
      phone: '+1234567890'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    await sleep(1500);
    
    // 6. Invalid request (to show error logging)
    console.log('❌ Making invalid request...');
    try {
      await axios.get(`${baseURL}/nonexistent-endpoint`);
    } catch (error) {
      // Expected 404 error
    }
    await sleep(1500);
    
    // 7. Unauthorized request
    console.log('🚫 Making unauthorized request...');
    try {
      await axios.get(`${baseURL}/users`); // No token
    } catch (error) {
      // Expected 401 error
    }
    
    console.log('\n✅ Demo completed! Check the server console for beautiful API logs.');
    
  } catch (error) {
    console.error('❌ Demo failed:', error.response?.data || error.message);
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Run demo after a short delay
setTimeout(demoApiCalls, 2000);