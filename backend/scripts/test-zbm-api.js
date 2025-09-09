const axios = require('axios');

async function testZBMAPI() {
  try {
    console.log('🧪 Testing ZBM API endpoints...');
    
    // First, login as ZBM to get token
    console.log('\n1️⃣ Logging in as ZBM...');
    const loginResponse = await axios.post('http://localhost:8080/api/auth/login', {
      email: 'zbm1@medicalsystem.com',
      password: 'TestUser@123'
    });
    
    if (!loginResponse.data.success) {
      throw new Error('Login failed: ' + loginResponse.data.error?.message);
    }
    
    const token = loginResponse.data.data.token;
    const user = loginResponse.data.data.user;
    
    console.log('✅ Login successful');
    console.log('   User:', user.name);
    console.log('   Role:', user.role);
    console.log('   Token:', token.substring(0, 20) + '...');
    
    // Test ZBM pending forms endpoint
    console.log('\n2️⃣ Fetching pending forms...');
    const pendingResponse = await axios.get('http://localhost:8080/api/survey-workflow/zbm-pending', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (pendingResponse.data.success) {
      console.log('✅ Pending forms API working');
      console.log('   Forms count:', pendingResponse.data.data.length);
      
      if (pendingResponse.data.data.length > 0) {
        console.log('   Forms:');
        pendingResponse.data.data.forEach(form => {
          console.log(`     - Form #${form.form_id} by ${form.user.name} (Status: ${form.status})`);
        });
      } else {
        console.log('   No pending forms (this is expected based on our database check)');
      }
    } else {
      console.log('❌ Pending forms API failed:', pendingResponse.data);
    }
    
    console.log('\n✅ ZBM API test completed successfully!');
    
  } catch (error) {
    console.error('❌ ZBM API test failed:', error.response?.data || error.message);
  }
}

testZBMAPI();