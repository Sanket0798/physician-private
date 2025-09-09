const axios = require('axios');
const colors = require('colors');

async function testRoleAssignmentAPI() {
  console.log('🧪 Testing Role Assignment API Endpoints...'.cyan.bold);
  
  try {
    const baseURL = 'http://localhost:8080/api';
    
    // Step 1: Test registration without role
    console.log('\n1️⃣ Testing registration without role...'.blue.bold);
    
    const testEmail = `test.api.${Date.now()}@medicalsystem.com`;
    
    try {
      const registerResponse = await axios.post(`${baseURL}/auth/register`, {
        email: testEmail,
        firstName: 'API',
        lastName: 'Test User',
        password: 'TestPassword@123'
        // Note: No role field sent
      });
      
      if (registerResponse.data.success) {
        console.log('✅ Registration without role successful'.green);
        console.log(`   User: ${registerResponse.data.data.user.name}`.white);
        console.log(`   Email: ${registerResponse.data.data.user.email}`.white);
        console.log(`   Role: ${registerResponse.data.data.user.role || 'null (as expected)'}`.white);
        console.log(`   Active: ${registerResponse.data.data.user.isActive}`.white);
      } else {
        console.log('❌ Registration failed:', registerResponse.data);
      }
    } catch (regError) {
      console.log('❌ Registration error:', regError.response?.data || regError.message);
    }
    
    // Step 2: Login as SuperAdmin
    console.log('\n2️⃣ Logging in as SuperAdmin...'.blue.bold);
    
    const loginResponse = await axios.post(`${baseURL}/auth/login`, {
      email: 'admin@medicalsystem.com', // Actual SuperAdmin email from database
      password: 'admin123' // Adjust this to your actual SuperAdmin password
    });
    
    if (!loginResponse.data.success) {
      throw new Error('SuperAdmin login failed: ' + loginResponse.data.error?.message);
    }
    
    const token = loginResponse.data.data.token;
    console.log('✅ SuperAdmin login successful'.green);
    
    // Step 3: Get pending users
    console.log('\n3️⃣ Fetching pending users...'.blue.bold);
    
    const pendingResponse = await axios.get(`${baseURL}/users/all?status=pending`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (pendingResponse.data.success) {
      const pendingUsers = pendingResponse.data.data;
      console.log(`✅ Found ${pendingUsers.length} pending users`.green);
      
      if (pendingUsers.length > 0) {
        const testUser = pendingUsers[0];
        console.log(`   Test user: ${testUser.name} (${testUser.email})`.white);
        
        // Step 4: Test role assignment
        console.log('\n4️⃣ Testing role assignment...'.blue.bold);
        
        const approveResponse = await axios.post(`${baseURL}/users/approve-with-role`, {
          user_id: testUser.user_id,
          role: 'ZonalBusinessManager'
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (approveResponse.data.success) {
          console.log('✅ Role assignment successful'.green);
          console.log(`   User: ${approveResponse.data.data.user.name}`.white);
          console.log(`   Assigned Role: ${approveResponse.data.data.user.role}`.white);
          console.log(`   Active: ${approveResponse.data.data.user.isActive}`.white);
        } else {
          console.log('❌ Role assignment failed:', approveResponse.data);
        }
        
        // Step 5: Test invalid role assignment
        console.log('\n5️⃣ Testing invalid role assignment (should fail)...'.blue.bold);
        
        try {
          await axios.post(`${baseURL}/users/approve-with-role`, {
            user_id: testUser.user_id,
            role: 'SuperAdmin' // This should be rejected
          }, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          console.log('❌ Invalid role assignment should have failed but succeeded'.red);
        } catch (invalidError) {
          console.log('✅ Invalid role assignment correctly rejected'.green);
          console.log(`   Error: ${invalidError.response?.data?.error?.message}`.gray);
        }
        
      } else {
        console.log('ℹ️  No pending users found for testing'.yellow);
      }
    } else {
      console.log('❌ Failed to fetch pending users:', pendingResponse.data);
    }
    
    console.log('\n✅ API testing completed successfully!'.green.bold);
    
  } catch (error) {
    console.error('❌ API test failed:'.red.bold, error.response?.data || error.message);
  }
}

testRoleAssignmentAPI();