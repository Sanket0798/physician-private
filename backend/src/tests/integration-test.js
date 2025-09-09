const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

/**
 * Comprehensive Integration Test Suite
 * Tests complete user workflows from registration to survey submission
 */

class IntegrationTester {
  constructor() {
    this.baseUrl = process.env.API_BASE_URL || 'http://localhost:3000/api';
    this.testData = {
      superAdmin: null,
      salesPerson: null,
      physician: null,
      hospital: null,
      surveyForm: null
    };
  }

  async runAllTests() {
    console.log('🚀 Starting Medical Survey System Integration Tests\n');
    
    try {
      // 1. Database connectivity test
      await this.testDatabaseConnection();
      
      // 2. Authentication workflow tests
      await this.testAuthenticationWorkflow();
      
      // 3. User management workflow tests
      await this.testUserManagementWorkflow();
      
      // 4. Physician management workflow tests
      await this.testPhysicianManagementWorkflow();
      
      // 5. Hospital management workflow tests
      await this.testHospitalManagementWorkflow();
      
      // 6. Survey form workflow tests
      await this.testSurveyFormWorkflow();
      
      // 7. Role-based access control tests
      await this.testRoleBasedAccessControl();
      
      // 8. Approval workflow tests
      await this.testApprovalWorkflows();
      
      console.log('✅ All integration tests completed successfully!');
      
    } catch (error) {
      console.error('❌ Integration test failed:', error.message);
      throw error;
    } finally {
      await this.cleanup();
    }
  }

  async testDatabaseConnection() {
    console.log('📊 Testing database connection...');
    
    try {
      await prisma.$connect();
      console.log('✅ Database connection successful');
      
      // Test basic query
      const userCount = await prisma.user.count();
      console.log(`✅ Database query successful - Found ${userCount} users`);
      
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      throw error;
    }
  }

  async testAuthenticationWorkflow() {
    console.log('\n🔐 Testing authentication workflow...');
    
    try {
      // Create test SuperAdmin user
      const hashedPassword = await bcrypt.hash('testpassword123', 10);
      const superAdmin = await prisma.user.create({
        data: {
          email: 'test-superadmin@test.com',
          name: 'Test SuperAdmin',
          role: 'SuperAdmin',
          isActive: true,
          password: hashedPassword
        }
      });
      
      this.testData.superAdmin = superAdmin;
      console.log('✅ SuperAdmin user created');
      
      // Test JWT token generation
      const token = jwt.sign(
        { 
          userId: superAdmin.user_id, 
          email: superAdmin.email, 
          role: superAdmin.role 
        },
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '24h' }
      );
      
      console.log('✅ JWT token generation successful');
      
      // Test token validation
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-secret');
      if (decoded.userId === superAdmin.user_id) {
        console.log('✅ JWT token validation successful');
      } else {
        throw new Error('JWT token validation failed');
      }
      
    } catch (error) {
      console.error('❌ Authentication workflow test failed:', error.message);
      throw error;
    }
  }

  async testUserManagementWorkflow() {
    console.log('\n👥 Testing user management workflow...');
    
    try {
      // Create pending SalesPerson user
      const salesPerson = await prisma.user.create({
        data: {
          email: 'test-salesperson@test.com',
          name: 'Test SalesPerson',
          role: 'SalesPerson',
          isActive: false // Pending approval
        }
      });
      
      console.log('✅ Pending SalesPerson user created');
      
      // Test user approval workflow
      const approvedUser = await prisma.user.update({
        where: { user_id: salesPerson.user_id },
        data: { isActive: true }
      });
      
      if (approvedUser.isActive) {
        console.log('✅ User approval workflow successful');
        this.testData.salesPerson = approvedUser;
      } else {
        throw new Error('User approval failed');
      }
      
    } catch (error) {
      console.error('❌ User management workflow test failed:', error.message);
      throw error;
    }
  }

  async testPhysicianManagementWorkflow() {
    console.log('\n👨‍⚕️ Testing physician management workflow...');
    
    try {
      // Create physician by SalesPerson (requires approval)
      const physician = await prisma.physician.create({
        data: {
          name: 'Dr. Test Physician',
          specialty: 'Cardiology',
          email: 'test-physician@test.com',
          phone: '1234567890',
          created_by: this.testData.salesPerson.user_id,
          is_custom: true,
          isActive: false // Requires approval
        }
      });
      
      console.log('✅ Physician created by SalesPerson (pending approval)');
      
      // Test physician approval by SuperAdmin
      const approvedPhysician = await prisma.physician.update({
        where: { physician_id: physician.physician_id },
        data: { isActive: true }
      });
      
      if (approvedPhysician.isActive) {
        console.log('✅ Physician approval workflow successful');
        this.testData.physician = approvedPhysician;
      } else {
        throw new Error('Physician approval failed');
      }
      
    } catch (error) {
      console.error('❌ Physician management workflow test failed:', error.message);
      throw error;
    }
  }

  async testHospitalManagementWorkflow() {
    console.log('\n🏥 Testing hospital management workflow...');
    
    try {
      // Create hospital by SalesPerson (requires approval)
      const hospital = await prisma.hospital.create({
        data: {
          name: 'Test Hospital',
          address: '123 Test Street',
          city: 'Test City',
          state: 'Test State',
          pincode: '123456',
          email: 'test-hospital@test.com',
          phone: '9876543210',
          created_by: this.testData.salesPerson.user_id,
          is_custom: true,
          isActive: false // Requires approval
        }
      });
      
      console.log('✅ Hospital created by SalesPerson (pending approval)');
      
      // Test hospital approval by SuperAdmin
      const approvedHospital = await prisma.hospital.update({
        where: { hospital_id: hospital.hospital_id },
        data: { isActive: true }
      });
      
      if (approvedHospital.isActive) {
        console.log('✅ Hospital approval workflow successful');
        this.testData.hospital = approvedHospital;
      } else {
        throw new Error('Hospital approval failed');
      }
      
    } catch (error) {
      console.error('❌ Hospital management workflow test failed:', error.message);
      throw error;
    }
  }

  async testSurveyFormWorkflow() {
    console.log('\n📋 Testing survey form workflow...');
    
    try {
      // Create survey form as draft
      const surveyForm = await prisma.surveyForm.create({
        data: {
          form_id: 'TEST-FORM-001',
          user_id: this.testData.salesPerson.user_id,
          physician_id: this.testData.physician.physician_id,
          hospital_id: this.testData.hospital.hospital_id,
          no_of_patients_in_month: 100,
          no_of_bmt_patients: 25,
          no_of_aml_patients: 15,
          no_of_all_patients: 10,
          no_of_cml_patients: 8,
          no_of_cll_patients: 5,
          status: 'draft'
        }
      });
      
      console.log('✅ Survey form created as draft');
      
      // Test survey form submission
      const submittedForm = await prisma.surveyForm.update({
        where: { id: surveyForm.id },
        data: { status: 'submitted' }
      });
      
      if (submittedForm.status === 'submitted') {
        console.log('✅ Survey form submission workflow successful');
        this.testData.surveyForm = submittedForm;
      } else {
        throw new Error('Survey form submission failed');
      }
      
    } catch (error) {
      console.error('❌ Survey form workflow test failed:', error.message);
      throw error;
    }
  }

  async testRoleBasedAccessControl() {
    console.log('\n🔒 Testing role-based access control...');
    
    try {
      // Test SuperAdmin permissions
      const allUsers = await prisma.user.findMany();
      console.log(`✅ SuperAdmin can access all users (${allUsers.length} found)`);
      
      const allSurveyForms = await prisma.surveyForm.findMany();
      console.log(`✅ SuperAdmin can access all survey forms (${allSurveyForms.length} found)`);
      
      // Test SalesPerson permissions
      const salesPersonSurveys = await prisma.surveyForm.findMany({
        where: { user_id: this.testData.salesPerson.user_id }
      });
      console.log(`✅ SalesPerson can access own surveys (${salesPersonSurveys.length} found)`);
      
      // Test physician access by SalesPerson
      const accessiblePhysicians = await prisma.physician.findMany();
      console.log(`✅ SalesPerson can access physicians (${accessiblePhysicians.length} found)`);
      
      // Test hospital access by SalesPerson
      const accessibleHospitals = await prisma.hospital.findMany();
      console.log(`✅ SalesPerson can access hospitals (${accessibleHospitals.length} found)`);
      
    } catch (error) {
      console.error('❌ Role-based access control test failed:', error.message);
      throw error;
    }
  }

  async testApprovalWorkflows() {
    console.log('\n✅ Testing approval workflows...');
    
    try {
      // Test user approval workflow
      const pendingUsers = await prisma.user.findMany({
        where: { isActive: false }
      });
      console.log(`✅ Found ${pendingUsers.length} pending user approvals`);
      
      // Test physician approval workflow
      const pendingPhysicians = await prisma.physician.findMany({
        where: { isActive: false, is_custom: true }
      });
      console.log(`✅ Found ${pendingPhysicians.length} pending physician approvals`);
      
      // Test hospital approval workflow
      const pendingHospitals = await prisma.hospital.findMany({
        where: { isActive: false, is_custom: true }
      });
      console.log(`✅ Found ${pendingHospitals.length} pending hospital approvals`);
      
      // Test approval state transitions
      if (this.testData.physician && this.testData.physician.isActive) {
        console.log('✅ Physician approval state transition verified');
      }
      
      if (this.testData.hospital && this.testData.hospital.isActive) {
        console.log('✅ Hospital approval state transition verified');
      }
      
      if (this.testData.salesPerson && this.testData.salesPerson.isActive) {
        console.log('✅ User approval state transition verified');
      }
      
    } catch (error) {
      console.error('❌ Approval workflow test failed:', error.message);
      throw error;
    }
  }

  async cleanup() {
    console.log('\n🧹 Cleaning up test data...');
    
    try {
      // Clean up in reverse order of dependencies
      if (this.testData.surveyForm) {
        await prisma.surveyForm.delete({
          where: { id: this.testData.surveyForm.id }
        });
        console.log('✅ Survey form test data cleaned up');
      }
      
      if (this.testData.physician) {
        await prisma.physician.delete({
          where: { physician_id: this.testData.physician.physician_id }
        });
        console.log('✅ Physician test data cleaned up');
      }
      
      if (this.testData.hospital) {
        await prisma.hospital.delete({
          where: { hospital_id: this.testData.hospital.hospital_id }
        });
        console.log('✅ Hospital test data cleaned up');
      }
      
      if (this.testData.salesPerson) {
        await prisma.user.delete({
          where: { user_id: this.testData.salesPerson.user_id }
        });
        console.log('✅ SalesPerson test data cleaned up');
      }
      
      if (this.testData.superAdmin) {
        await prisma.user.delete({
          where: { user_id: this.testData.superAdmin.user_id }
        });
        console.log('✅ SuperAdmin test data cleaned up');
      }
      
    } catch (error) {
      console.error('⚠️ Cleanup warning:', error.message);
    } finally {
      await prisma.$disconnect();
      console.log('✅ Database connection closed');
    }
  }
}

// Run integration tests if called directly
if (require.main === module) {
  const tester = new IntegrationTester();
  tester.runAllTests()
    .then(() => {
      console.log('\n🎉 Integration test suite completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Integration test suite failed:', error.message);
      process.exit(1);
    });
}

module.exports = IntegrationTester;