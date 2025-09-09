const axios = require('axios');

async function simpleTest() {
  try {
    console.log('Testing simple API call...');
    const response = await axios.get('http://localhost:8080/api/auth/checkEmail?email=test@test.com');
    console.log('✅ Success:', response.status);
  } catch (error) {
    console.log('❌ Error:', error.response?.status, error.response?.data || error.message);
  }
}

simpleTest();