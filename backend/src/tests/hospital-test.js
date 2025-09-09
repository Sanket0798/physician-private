const request = require('supertest');
const app = require('../app');

// Test configuration
const testConfig = {
  superAdminCredentials: {
    email: 'admin@medicalsystem.com',
    password: 'admin123'
  },
  salesPersonCredentials: {
    email: 'sales@medicalsystem.com', 
    password: 'sales123'
  }
};

let superAdminToken = '';
let salesPersonToken = '';

/**
 * Hospital Management System Tests
 * Tests all hospital endpoints with proper authentication and authorization
 */

describe('Hospital Management System', () => {
  
  // Setup: Login users to get tokens
  beforeAll(async () => {
    console.log('Setting up test tokens...');
    
    // Login SuperAdmin
    const superAdminLogin = await request(app)
      .post('/api/auth/login')
      .send(testConfig.superAdminCredentials);
    
    if (superAdminLogin.status === 200) {
      superAdminToken = superAdminLogin.body.data.token;
      console.log('SuperAdmin token obtained');
    } else {
      console.error('Failed to login SuperAdmin:', superAdminLogin.body);
    }
    
    // Login SalesPerson
    const salesPersonLogin = await request(app)
      .post('/api/auth/login')
      .send(testConfig.salesPersonCredentials);
    
    if (salesPersonLogin.status === 200) {
      salesPersonToken = salesPersonLogin.body.data.token;
      console.log('SalesPerson token obtained');
    } else {
      console.error('Failed to login SalesPerson:', salesPersonLogin.body);
    }
  });

  describe('GET /api/hospitals/all', () => {
    test('SuperAdmin should be able to get all hospitals', async () => {
      const response = await request(app)
        .get('/api/hospitals/all')
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(typeof response.body.count).toBe('number');
    });

    test('SalesPerson should be able to get all hospitals', async () => {
      const response = await request(app)
        .get('/api/hospitals/all')
        .set('Authorization', `Bearer ${salesPersonToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test('Unauthenticated request should fail', async () => {
      const response = await request(app)
        .get('/api/hospitals/all');
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/hospitals/create', () => {
    const validHospitalData = {
      name: 'Test Hospital',
      address: '123 Medical Street',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      email: 'test@hospital.com',
      phone: '+91-9876543210'
    };

    test('SuperAdmin should create hospital with immediate approval', async () => {
      const hospitalData = {
        ...validHospitalData,
        name: 'SuperAdmin Hospital',
        email: 'superadmin@hospital.com'
      };

      const response = await request(app)
        .post('/api/hospitals/create')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send(hospitalData);
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.isActive).toBe(true);
      expect(response.body.data.is_custom).toBe(false);
      expect(response.body.message).toContain('approved successfully');
    });

    test('SalesPerson should create hospital pending approval', async () => {
      const hospitalData = {
        ...validHospitalData,
        name: 'SalesPerson Hospital',
        email: 'salesperson@hospital.com'
      };

      const response = await request(app)
        .post('/api/hospitals/create')
        .set('Authorization', `Bearer ${salesPersonToken}`)
        .send(hospitalData);
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.isActive).toBe(false);
      expect(response.body.data.is_custom).toBe(true);
      expect(response.body.message).toContain('Pending SuperAdmin approval');
    });

    test('Should validate required fields', async () => {
      const incompleteData = {
        name: 'Test Hospital'
        // Missing required fields: city, state, pincode
      };

      const response = await request(app)
        .post('/api/hospitals/create')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send(incompleteData);
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('required fields');
    });

    test('Should validate email format', async () => {
      const invalidEmailData = {
        ...validHospitalData,
        email: 'invalid-email'
      };

      const response = await request(app)
        .post('/api/hospitals/create')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send(invalidEmailData);
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Invalid email format');
    });

    test('Should validate pincode format', async () => {
      const invalidPincodeData = {
        ...validHospitalData,
        pincode: '12345' // Should be 6 digits
      };

      const response = await request(app)
        .post('/api/hospitals/create')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send(invalidPincodeData);
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('6-digit number');
    });

    test('Should prevent duplicate email', async () => {
      const duplicateEmailData = {
        ...validHospitalData,
        name: 'Another Hospital',
        email: 'test@hospital.com' // Same as first test
      };

      const response = await request(app)
        .post('/api/hospitals/create')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send(duplicateEmailData);
      
      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('already exists');
    });
  });

  describe('PUT /api/hospitals/:hospitalId/approve', () => {
    let pendingHospitalId = '';

    beforeAll(async () => {
      // Create a pending hospital by SalesPerson
      const hospitalData = {
        name: 'Pending Approval Hospital',
        city: 'Delhi',
        state: 'Delhi',
        pincode: '110001',
        email: 'pending@hospital.com'
      };

      const response = await request(app)
        .post('/api/hospitals/create')
        .set('Authorization', `Bearer ${salesPersonToken}`)
        .send(hospitalData);
      
      if (response.status === 201) {
        pendingHospitalId = response.body.data.hospital_id;
      }
    });

    test('SuperAdmin should be able to approve hospital', async () => {
      if (!pendingHospitalId) {
        console.log('Skipping approval test - no pending hospital created');
        return;
      }

      const response = await request(app)
        .put(`/api/hospitals/${pendingHospitalId}/approve`)
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.isActive).toBe(true);
      expect(response.body.message).toContain('approved successfully');
    });

    test('SalesPerson should not be able to approve hospital', async () => {
      const response = await request(app)
        .put(`/api/hospitals/non-existent-id/approve`)
        .set('Authorization', `Bearer ${salesPersonToken}`);
      
      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INSUFFICIENT_PERMISSIONS');
    });

    test('Should validate hospital ID format', async () => {
      const response = await request(app)
        .put('/api/hospitals/invalid-id/approve')
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Invalid hospital ID format');
    });

    test('Should handle non-existent hospital', async () => {
      const fakeId = '12345678-1234-1234-1234-123456789012';
      const response = await request(app)
        .put(`/api/hospitals/${fakeId}/approve`)
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('not found');
    });
  });
});

// Manual test runner
if (require.main === module) {
  console.log('Running Hospital Management Tests...');
  console.log('Make sure the server is running and test users exist in the database.');
  console.log('Run with: node src/tests/hospital-test.js');
}