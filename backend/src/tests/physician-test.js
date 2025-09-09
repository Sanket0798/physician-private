const request = require('supertest');
const app = require('../app');
const prisma = require('../config/database');
const { hashPassword } = require('../utils/passwordUtils');
const { generateToken } = require('../utils/jwtUtils');

// Test physician management functionality
async function testPhysicianManagement() {
  console.log('Testing Physician Management System...\n');
  
  try {
    // Clean up any existing test data
    await prisma.physician.deleteMany({
      where: {
        email: {
          in: ['testphysician@example.com', 'salesphysician@example.com']
        }
      }
    });
    
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['superadmin@test.com', 'salesperson@test.com']
        }
      }
    });
    
    // Create test users
    console.log('1. Creating test users...');
    const hashedPassword = await hashPassword('testpassword123');
    
    const superAdmin = await prisma.user.create({
      data: {
        email: 'superadmin@test.com',
        name: 'Super Admin',
        password: hashedPassword,
        role: 'SuperAdmin',
        isActive: true
      }
    });
    
    const salesPerson = await prisma.user.create({
      data: {
        email: 'salesperson@test.com',
        name: 'Sales Person',
        password: hashedPassword,
        role: 'SalesPerson',
        isActive: true
      }
    });
    
    console.log('✓ Test users created');
    
    // Generate tokens
    const superAdminToken = generateToken({
      user_id: superAdmin.user_id,
      email: superAdmin.email,
      role: superAdmin.role
    });
    
    const salesPersonToken = generateToken({
      user_id: salesPerson.user_id,
      email: salesPerson.email,
      role: salesPerson.role
    });
    
    // Test 2: SuperAdmin creates physician (should be auto-approved)
    console.log('2. Testing SuperAdmin physician creation...');
    const superAdminPhysicianResponse = await request(app)
      .post('/api/physicians/create')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Dr. John Smith',
        specialty: 'Cardiology',
        email: 'testphysician@example.com',
        phone: '+1234567890'
      })
      .expect(201);
    
    console.log('✓ SuperAdmin physician creation successful');
    console.log('  - Physician should be auto-approved:', superAdminPhysicianResponse.body.data.isActive);
    console.log('  - Is custom:', superAdminPhysicianResponse.body.data.is_custom);
    
    // Test 3: SalesPerson creates physician (should need approval)
    console.log('3. Testing SalesPerson physician creation...');
    const salesPhysicianResponse = await request(app)
      .post('/api/physicians/create')
      .set('Authorization', `Bearer ${salesPersonToken}`)
      .send({
        name: 'Dr. Jane Doe',
        specialty: 'Neurology',
        email: 'salesphysician@example.com',
        phone: '+0987654321'
      })
      .expect(201);
    
    console.log('✓ SalesPerson physician creation successful');
    console.log('  - Physician needs approval:', !salesPhysicianResponse.body.data.isActive);
    console.log('  - Is custom:', salesPhysicianResponse.body.data.is_custom);
    
    const pendingPhysicianId = salesPhysicianResponse.body.data.physician_id;
    
    // Test 4: Get all physicians
    console.log('4. Testing get all physicians...');
    const getAllResponse = await request(app)
      .get('/api/physicians/all')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .expect(200);
    
    console.log('✓ Get all physicians successful');
    console.log('  - Total physicians:', getAllResponse.body.count);
    
    // Test 5: SuperAdmin approves pending physician
    console.log('5. Testing physician approval...');
    const approveResponse = await request(app)
      .put(`/api/physicians/${pendingPhysicianId}/approve`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .expect(200);
    
    console.log('✓ Physician approval successful');
    console.log('  - Approved physician is now active:', approveResponse.body.data.isActive);
    
    // Test 6: Test validation errors
    console.log('6. Testing validation errors...');
    
    // Missing required fields
    await request(app)
      .post('/api/physicians/create')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Dr. Test'
        // Missing specialty
      })
      .expect(400);
    
    console.log('✓ Validation error for missing specialty');
    
    // Invalid email format
    await request(app)
      .post('/api/physicians/create')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Dr. Test',
        specialty: 'Test Specialty',
        email: 'invalid-email'
      })
      .expect(400);
    
    console.log('✓ Validation error for invalid email');
    
    // Test 7: Test authorization
    console.log('7. Testing authorization...');
    
    // SalesPerson trying to approve (should fail)
    await request(app)
      .put(`/api/physicians/${pendingPhysicianId}/approve`)
      .set('Authorization', `Bearer ${salesPersonToken}`)
      .expect(403);
    
    console.log('✓ Authorization error for SalesPerson trying to approve');
    
    // Test 8: Test duplicate email
    console.log('8. Testing duplicate email validation...');
    await request(app)
      .post('/api/physicians/create')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Dr. Duplicate',
        specialty: 'Test Specialty',
        email: 'testphysician@example.com' // Same as first physician
      })
      .expect(409);
    
    console.log('✓ Duplicate email validation successful');
    
    console.log('\n✅ All physician management tests passed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response body:', error.response.body);
    }
  } finally {
    // Clean up test data
    await prisma.physician.deleteMany({
      where: {
        email: {
          in: ['testphysician@example.com', 'salesphysician@example.com']
        }
      }
    });
    
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['superadmin@test.com', 'salesperson@test.com']
        }
      }
    });
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  testPhysicianManagement()
    .then(() => {
      console.log('Test completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Test failed:', error);
      process.exit(1);
    });
}

module.exports = { testPhysicianManagement };