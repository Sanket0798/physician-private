const axios = require('axios');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

/**
 * API Endpoint Verification Suite
 * Tests all API endpoints with proper authentication and authorization
 */

class APIEndpointVerifier {
  constructor() {
    this.baseUrl = process.env.API_BASE_URL || 'http://localhost:3000/api';
    this.tokens = {
      superAdmin: null,
      salesPerson: null
    };
    this.testData = {
      superAdmin: null,
      salesPerson: null,
      physician: null,
      hospital: null,
      surveyForm: null
    };
  }

  async runAllVerifications() {
    console.log('🔍 Starting API Endpoint Verification Suite\n');
    
    try {
      // Setup test data and authentication
      await this.setupTestData();
      
      // Test all authentication endpoints
      await this.verifyAuthenticationEndpoints();
      
      // Test all user management endpoints
      await this.verifyUserManagementEndpoints();
      
      // Test all physician management endpoints
      await this.verifyPhysicianManagementEndpoints();
      
      // Test all hospital management endpoints
      await this.verifyHospitalManagementEndpoints();
      
      // Test all survey form endpoints
      await this.verifySurveyFormEndpoints();
      
      // Test role-based access control
      await this.verifyRoleBasedAccessControl();
      
      console.log('✅ All API endpoint verifications completed successfully!');
      
    } catch (error) {
      console.error('❌ API endpoint verification failed:', error.message);
      throw error;
    } finally {
      await this.cleanup();
    }
  }

  async setupTestData() {
    console.log('🔧 Setting up test data...');
    
    try {
      // Create SuperAdmin user
      const hashedPassword = await bcrypt.hash('testpassword123', 10);
      const superAdmin = await prisma.user.create({
        data: {
          email: 'api-test-superadmin@test.com',
          name: 'API Test SuperAdmin',
          role: 'SuperAdmin',
          isActive: true,
          password: hashedPassword
        }
      });
      
      this.testData.superAdmin = superAdmin;
      console.log('✅ SuperAdmin test user created');
      
      // Create SalesPerson user
      const salesPerson = await prisma.user.create({
        data: {
          email: 'api-test-salesperson@test.com',
          name: 'API Test SalesPerson',
          role: 'SalesPerson',
          isActive: true,
          password: hashedPassword
        }
      });
      
      this.testData.salesPerson = salesPerson;
      console.log('✅ SalesPerson test user created');
      
    } catch (error) {
      console.error('❌ Test data setup failed:', error.message);
      throw error;
    }
  }

  async verifyAuthenticationEndpoints() {
    console.log('\n🔐 Verifying authentication endpoints...');
    
    try {
      // Test /auth/checkEmail endpoint
      const checkEmailResponse = await axios.post(`${this.baseUrl}/auth/checkEmail`, {
        email: this.testData.superAdmin.email
      });
      
      if (checkEmailResponse.data.success && checkEmailResponse.data.exists) {
        console.log('✅ /auth/checkEmail endpoint working correctly');
      } else {
        throw new Error('/auth/checkEmail endpoint failed');
      }
      
      // Test /auth/login endpoint
      const loginResponse = await axios.post(`${this.baseUrl}/auth/login`, {
        email: this.testData.superAdmin.email,
        password: 'testpassword123'
      });
      
      if (loginResponse.data.success && loginResponse.data.token) {
        this.tokens.superAdmin = loginResponse.data.token;
        console.log('✅ /auth/login endpoint working correctly (SuperAdmin)');
      } else {
        throw new Error('/auth/login endpoint failed for SuperAdmin');
      }
      
      // Test SalesPerson login
      const salesLoginResponse = await axios.post(`${this.baseUrl}/auth/login`, {
        email: this.testData.salesPerson.email,
        password: 'testpassword123'
      });
      
      if (salesLoginResponse.data.success && salesLoginResponse.data.token) {
        this.tokens.salesPerson = salesLoginResponse.data.token;
        console.log('✅ /auth/login endpoint working correctly (SalesPerson)');
      } else {
        throw new Error('/auth/login endpoint failed for SalesPerson');
      }
      
      // Test /auth/register endpoint
      const registerResponse = await axios.post(`${this.baseUrl}/auth/register`, {
        email: 'new-test-user@test.com',
        firstName: 'New',
        lastName: 'User'
      });
      
      if (registerResponse.data.success) {
        console.log('✅ /auth/register endpoint working correctly');
        
        // Clean up the registered user
        await prisma.user.delete({
          where: { email: 'new-test-user@test.com' }
        });
      } else {
        throw new Error('/auth/register endpoint failed');
      }
      
    } catch (error) {
      console.error('❌ Authentication endpoint verification failed:', error.message);
      throw error;
    }
  }

  async verifyUserManagementEndpoints() {
    console.log('\n👥 Verifying user management endpoints...');
    
    try {
      const headers = { Authorization: `Bearer ${this.tokens.superAdmin}` };
      
      // Test /users/all endpoint
      const allUsersResponse = await axios.get(`${this.baseUrl}/users/all`, { headers });
      
      if (allUsersResponse.data.success && Array.isArray(allUsersResponse.data.users)) {
        console.log(`✅ /users/all endpoint working correctly (${allUsersResponse.data.users.length} users found)`);
      } else {
        throw new Error('/users/all endpoint failed');
      }
      
      // Test /users/create endpoint
      const createUserResponse = await axios.post(`${this.baseUrl}/users/create`, {
        email: 'created-test-user@test.com',
        name: 'Created Test User',
        role: 'SalesPerson'
      }, { headers });
      
      if (createUserResponse.data.success) {
        console.log('✅ /users/create endpoint working correctly');
        
        // Clean up the created user
        await prisma.user.delete({
          where: { email: 'created-test-user@test.com' }
        });
      } else {
        throw new Error('/users/create endpoint failed');
      }
      
    } catch (error) {
      console.error('❌ User management endpoint verification failed:', error.message);
      throw error;
    }
  }

  async verifyPhysicianManagementEndpoints() {
    console.log('\n👨‍⚕️ Verifying physician management endpoints...');
    
    try {
      const superAdminHeaders = { Authorization: `Bearer ${this.tokens.superAdmin}` };
      const salesPersonHeaders = { Authorization: `Bearer ${this.tokens.salesPerson}` };
      
      // Test /physicians/all endpoint (SuperAdmin)
      const allPhysiciansResponse = await axios.get(`${this.baseUrl}/physicians/all`, { 
        headers: superAdminHeaders 
      });
      
      if (allPhysiciansResponse.data.success && Array.isArray(allPhysiciansResponse.data.physicians)) {
        console.log(`✅ /physicians/all endpoint working correctly (${allPhysiciansResponse.data.physicians.length} physicians found)`);
      } else {
        throw new Error('/physicians/all endpoint failed');
      }
      
      // Test /physicians/create endpoint (SalesPerson)
      const createPhysicianResponse = await axios.post(`${this.baseUrl}/physicians/create`, {
        name: 'API Test Physician',
        specialty: 'Oncology',
        email: 'api-test-physician@test.com',
        phone: '1234567890'
      }, { headers: salesPersonHeaders });
      
      if (createPhysicianResponse.data.success) {
        this.testData.physician = createPhysicianResponse.data.physician;
        console.log('✅ /physicians/create endpoint working correctly');
      } else {
        throw new Error('/physicians/create endpoint failed');
      }
      
      // Test /physicians/approve endpoint (SuperAdmin)
      if (this.testData.physician) {
        const approvePhysicianResponse = await axios.put(
          `${this.baseUrl}/physicians/approve/${this.testData.physician.physician_id}`,
          {},
          { headers: superAdminHeaders }
        );
        
        if (approvePhysicianResponse.data.success) {
          console.log('✅ /physicians/approve endpoint working correctly');
        } else {
          throw new Error('/physicians/approve endpoint failed');
        }
      }
      
    } catch (error) {
      console.error('❌ Physician management endpoint verification failed:', error.message);
      throw error;
    }
  }

  async verifyHospitalManagementEndpoints() {
    console.log('\n🏥 Verifying hospital management endpoints...');
    
    try {
      const superAdminHeaders = { Authorization: `Bearer ${this.tokens.superAdmin}` };
      const salesPersonHeaders = { Authorization: `Bearer ${this.tokens.salesPerson}` };
      
      // Test /hospitals/all endpoint (SuperAdmin)
      const allHospitalsResponse = await axios.get(`${this.baseUrl}/hospitals/all`, { 
        headers: superAdminHeaders 
      });
      
      if (allHospitalsResponse.data.success && Array.isArray(allHospitalsResponse.data.hospitals)) {
        console.log(`✅ /hospitals/all endpoint working correctly (${allHospitalsResponse.data.hospitals.length} hospitals found)`);
      } else {
        throw new Error('/hospitals/all endpoint failed');
      }
      
      // Test /hospitals/create endpoint (SalesPerson)
      const createHospitalResponse = await axios.post(`${this.baseUrl}/hospitals/create`, {
        name: 'API Test Hospital',
        address: '123 API Test Street',
        city: 'Test City',
        state: 'Test State',
        pincode: '123456',
        email: 'api-test-hospital@test.com',
        phone: '9876543210'
      }, { headers: salesPersonHeaders });
      
      if (createHospitalResponse.data.success) {
        this.testData.hospital = createHospitalResponse.data.hospital;
        console.log('✅ /hospitals/create endpoint working correctly');
      } else {
        throw new Error('/hospitals/create endpoint failed');
      }
      
      // Test /hospitals/approve endpoint (SuperAdmin)
      if (this.testData.hospital) {
        const approveHospitalResponse = await axios.put(
          `${this.baseUrl}/hospitals/approve/${this.testData.hospital.hospital_id}`,
          {},
          { headers: superAdminHeaders }
        );
        
        if (approveHospitalResponse.data.success) {
          console.log('✅ /hospitals/approve endpoint working correctly');
        } else {
          throw new Error('/hospitals/approve endpoint failed');
        }
      }
      
    } catch (error) {
      console.error('❌ Hospital management endpoint verification failed:', error.message);
      throw error;
    }
  }

  async verifySurveyFormEndpoints() {
    console.log('\n📋 Verifying survey form endpoints...');
    
    try {
      const salesPersonHeaders = { Authorization: `Bearer ${this.tokens.salesPerson}` };
      const superAdminHeaders = { Authorization: `Bearer ${this.tokens.superAdmin}` };
      
      // Ensure we have physician and hospital for survey creation
      if (!this.testData.physician || !this.testData.hospital) {
        throw new Error('Missing physician or hospital data for survey form testing');
      }
      
      // Test /surveyForms/create endpoint
      const createSurveyResponse = await axios.post(`${this.baseUrl}/surveyForms/create`, {
        form_id: 'API-TEST-FORM-001',
        physician_id: this.testData.physician.physician_id,
        hospital_id: this.testData.hospital.hospital_id,
        no_of_patients_in_month: 150,
        no_of_bmt_patients: 30,
        no_of_aml_patients: 20,
        no_of_all_patients: 15,
        no_of_cml_patients: 10,
        no_of_cll_patients: 8,
        status: 'draft'
      }, { headers: salesPersonHeaders });
      
      if (createSurveyResponse.data.success) {
        this.testData.surveyForm = createSurveyResponse.data.surveyForm;
        console.log('✅ /surveyForms/create endpoint working correctly');
      } else {
        throw new Error('/surveyForms/create endpoint failed');
      }
      
      // Test /surveyForms/all endpoint (SalesPerson - own surveys)
      const salesPersonSurveysResponse = await axios.get(`${this.baseUrl}/surveyForms/all`, { 
        headers: salesPersonHeaders 
      });
      
      if (salesPersonSurveysResponse.data.success && Array.isArray(salesPersonSurveysResponse.data.surveyForms)) {
        console.log(`✅ /surveyForms/all endpoint working correctly for SalesPerson (${salesPersonSurveysResponse.data.surveyForms.length} surveys found)`);
      } else {
        throw new Error('/surveyForms/all endpoint failed for SalesPerson');
      }
      
      // Test /surveyForms/all endpoint (SuperAdmin - all surveys)
      const allSurveysResponse = await axios.get(`${this.baseUrl}/surveyForms/all`, { 
        headers: superAdminHeaders 
      });
      
      if (allSurveysResponse.data.success && Array.isArray(allSurveysResponse.data.surveyForms)) {
        console.log(`✅ /surveyForms/all endpoint working correctly for SuperAdmin (${allSurveysResponse.data.surveyForms.length} surveys found)`);
      } else {
        throw new Error('/surveyForms/all endpoint failed for SuperAdmin');
      }
      
      // Test /surveyForms/:id endpoint
      if (this.testData.surveyForm) {
        const getSurveyResponse = await axios.get(
          `${this.baseUrl}/surveyForms/${this.testData.surveyForm.id}`,
          { headers: salesPersonHeaders }
        );
        
        if (getSurveyResponse.data.success) {
          console.log('✅ /surveyForms/:id endpoint working correctly');
        } else {
          throw new Error('/surveyForms/:id endpoint failed');
        }
      }
      
    } catch (error) {
      console.error('❌ Survey form endpoint verification failed:', error.message);
      throw error;
    }
  }

  async verifyRoleBasedAccessControl() {
    console.log('\n🔒 Verifying role-based access control...');
    
    try {
      const salesPersonHeaders = { Authorization: `Bearer ${this.tokens.salesPerson}` };
      
      // Test that SalesPerson cannot access SuperAdmin-only endpoints
      try {
        await axios.get(`${this.baseUrl}/users/all`, { headers: salesPersonHeaders });
        throw new Error('SalesPerson should not have access to /users/all');
      } catch (error) {
        if (error.response && error.response.status === 403) {
          console.log('✅ SalesPerson correctly denied access to /users/all');
        } else {
          throw error;
        }
      }
      
      try {
        await axios.post(`${this.baseUrl}/users/create`, {
          email: 'unauthorized-test@test.com',
          name: 'Unauthorized User',
          role: 'SalesPerson'
        }, { headers: salesPersonHeaders });
        throw new Error('SalesPerson should not have access to /users/create');
      } catch (error) {
        if (error.response && error.response.status === 403) {
          console.log('✅ SalesPerson correctly denied access to /users/create');
        } else {
          throw error;
        }
      }
      
      // Test that unauthenticated requests are denied
      try {
        await axios.get(`${this.baseUrl}/physicians/all`);
        throw new Error('Unauthenticated request should be denied');
      } catch (error) {
        if (error.response && error.response.status === 401) {
          console.log('✅ Unauthenticated request correctly denied');
        } else {
          throw error;
        }
      }
      
    } catch (error) {
      console.error('❌ Role-based access control verification failed:', error.message);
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

// Run API endpoint verification if called directly
if (require.main === module) {
  const verifier = new APIEndpointVerifier();
  verifier.runAllVerifications()
    .then(() => {
      console.log('\n🎉 API endpoint verification suite completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 API endpoint verification suite failed:', error.message);
      process.exit(1);
    });
}

module.exports = APIEndpointVerifier;