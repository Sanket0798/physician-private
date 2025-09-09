const request = require('supertest');
const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { requirePermission, requireSuperAdmin, requireSalesPerson, requireOwnershipOrSuperAdmin } = require('../middleware/authorization');
const { generateToken } = require('../utils/jwtUtils');
const { ROLES, HTTP_STATUS, ERROR_CODES } = require('../config/constants');

// Create test app
const createTestApp = () => {
  const app = express();
  app.use(express.json());
  
  // Test routes for different permissions
  app.get('/test/users/all', authenticateToken, requirePermission('users.getAll'), (req, res) => {
    res.json({ success: true, message: 'Access granted to users.getAll' });
  });
  
  app.post('/test/users/create', authenticateToken, requirePermission('users.create'), (req, res) => {
    res.json({ success: true, message: 'Access granted to users.create' });
  });
  
  app.get('/test/physicians/all', authenticateToken, requirePermission('physicians.getAll'), (req, res) => {
    res.json({ success: true, message: 'Access granted to physicians.getAll' });
  });
  
  app.post('/test/physicians/create', authenticateToken, requirePermission('physicians.create'), (req, res) => {
    res.json({ success: true, message: 'Access granted to physicians.create' });
  });
  
  app.post('/test/physicians/approve', authenticateToken, requirePermission('physicians.approve'), (req, res) => {
    res.json({ success: true, message: 'Access granted to physicians.approve' });
  });
  
  app.post('/test/surveyforms/create', authenticateToken, requirePermission('surveyForms.create'), (req, res) => {
    res.json({ success: true, message: 'Access granted to surveyForms.create' });
  });
  
  app.get('/test/superadmin-only', authenticateToken, requireSuperAdmin, (req, res) => {
    res.json({ success: true, message: 'Access granted to SuperAdmin only route' });
  });
  
  app.get('/test/salesperson-or-higher', authenticateToken, requireSalesPerson, (req, res) => {
    res.json({ success: true, message: 'Access granted to SalesPerson or higher' });
  });
  
  app.get('/test/ownership/:user_id', authenticateToken, requireOwnershipOrSuperAdmin('user_id'), (req, res) => {
    res.json({ success: true, message: 'Access granted to resource owner or SuperAdmin' });
  });
  
  return app;
};

// Test data
const superAdminUser = {
  user_id: 'super-admin-id',
  email: 'admin@test.com',
  role: ROLES.SUPER_ADMIN
};

const salesPersonUser = {
  user_id: 'sales-person-id',
  email: 'sales@test.com',
  role: ROLES.SALES_PERSON
};

const invalidRoleUser = {
  user_id: 'invalid-user-id',
  email: 'invalid@test.com',
  role: 'InvalidRole'
};

// Generate test tokens
const superAdminToken = generateToken(superAdminUser);
const salesPersonToken = generateToken(salesPersonUser);
const invalidRoleToken = generateToken(invalidRoleUser);

describe('Authorization Middleware Tests', () => {
  let app;
  
  beforeAll(() => {
    app = createTestApp();
  });
  
  describe('SuperAdmin Permissions', () => {
    test('SuperAdmin should access users.getAll', async () => {
      const response = await request(app)
        .get('/test/users/all')
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.body.success).toBe(true);
    });
    
    test('SuperAdmin should access users.create', async () => {
      const response = await request(app)
        .post('/test/users/create')
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.body.success).toBe(true);
    });
    
    test('SuperAdmin should access physicians.getAll', async () => {
      const response = await request(app)
        .get('/test/physicians/all')
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.body.success).toBe(true);
    });
    
    test('SuperAdmin should access physicians.create', async () => {
      const response = await request(app)
        .post('/test/physicians/create')
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.body.success).toBe(true);
    });
    
    test('SuperAdmin should access physicians.approve', async () => {
      const response = await request(app)
        .post('/test/physicians/approve')
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.body.success).toBe(true);
    });
    
    test('SuperAdmin should NOT access surveyForms.create', async () => {
      const response = await request(app)
        .post('/test/surveyforms/create')
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.FORBIDDEN);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe(ERROR_CODES.INSUFFICIENT_PERMISSIONS);
    });
  });
  
  describe('SalesPerson Permissions', () => {
    test('SalesPerson should NOT access users.getAll', async () => {
      const response = await request(app)
        .get('/test/users/all')
        .set('Authorization', `Bearer ${salesPersonToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.FORBIDDEN);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe(ERROR_CODES.INSUFFICIENT_PERMISSIONS);
    });
    
    test('SalesPerson should NOT access users.create', async () => {
      const response = await request(app)
        .post('/test/users/create')
        .set('Authorization', `Bearer ${salesPersonToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.FORBIDDEN);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe(ERROR_CODES.INSUFFICIENT_PERMISSIONS);
    });
    
    test('SalesPerson should access physicians.getAll', async () => {
      const response = await request(app)
        .get('/test/physicians/all')
        .set('Authorization', `Bearer ${salesPersonToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.body.success).toBe(true);
    });
    
    test('SalesPerson should access physicians.create', async () => {
      const response = await request(app)
        .post('/test/physicians/create')
        .set('Authorization', `Bearer ${salesPersonToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.body.success).toBe(true);
    });
    
    test('SalesPerson should NOT access physicians.approve', async () => {
      const response = await request(app)
        .post('/test/physicians/approve')
        .set('Authorization', `Bearer ${salesPersonToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.FORBIDDEN);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe(ERROR_CODES.INSUFFICIENT_PERMISSIONS);
    });
    
    test('SalesPerson should access surveyForms.create', async () => {
      const response = await request(app)
        .post('/test/surveyforms/create')
        .set('Authorization', `Bearer ${salesPersonToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.body.success).toBe(true);
    });
  });
  
  describe('Role-based Middleware Tests', () => {
    test('SuperAdmin should access SuperAdmin-only route', async () => {
      const response = await request(app)
        .get('/test/superadmin-only')
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.body.success).toBe(true);
    });
    
    test('SalesPerson should NOT access SuperAdmin-only route', async () => {
      const response = await request(app)
        .get('/test/superadmin-only')
        .set('Authorization', `Bearer ${salesPersonToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.FORBIDDEN);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe(ERROR_CODES.INSUFFICIENT_PERMISSIONS);
    });
    
    test('SuperAdmin should access SalesPerson-or-higher route', async () => {
      const response = await request(app)
        .get('/test/salesperson-or-higher')
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.body.success).toBe(true);
    });
    
    test('SalesPerson should access SalesPerson-or-higher route', async () => {
      const response = await request(app)
        .get('/test/salesperson-or-higher')
        .set('Authorization', `Bearer ${salesPersonToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.body.success).toBe(true);
    });
  });
  
  describe('Resource Ownership Tests', () => {
    test('SuperAdmin should access any user resource', async () => {
      const response = await request(app)
        .get('/test/ownership/any-user-id')
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.body.success).toBe(true);
    });
    
    test('SalesPerson should access their own resource', async () => {
      const response = await request(app)
        .get(`/test/ownership/${salesPersonUser.user_id}`)
        .set('Authorization', `Bearer ${salesPersonToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.body.success).toBe(true);
    });
    
    test('SalesPerson should NOT access other user resource', async () => {
      const response = await request(app)
        .get('/test/ownership/other-user-id')
        .set('Authorization', `Bearer ${salesPersonToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.FORBIDDEN);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe(ERROR_CODES.INSUFFICIENT_PERMISSIONS);
    });
  });
  
  describe('Invalid Token Tests', () => {
    test('Should reject request without token', async () => {
      const response = await request(app)
        .get('/test/users/all');
      
      expect(response.status).toBe(HTTP_STATUS.UNAUTHORIZED);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe(ERROR_CODES.TOKEN_INVALID);
    });
    
    test('Should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/test/users/all')
        .set('Authorization', 'Bearer invalid-token');
      
      expect(response.status).toBe(HTTP_STATUS.UNAUTHORIZED);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe(ERROR_CODES.TOKEN_INVALID);
    });
    
    test('Should reject request with invalid role', async () => {
      const response = await request(app)
        .get('/test/salesperson-or-higher')
        .set('Authorization', `Bearer ${invalidRoleToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.FORBIDDEN);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe(ERROR_CODES.INSUFFICIENT_PERMISSIONS);
    });
  });
  
  describe('Permission Configuration Tests', () => {
    test('Should handle invalid permission configuration', async () => {
      const testApp = express();
      testApp.use(express.json());
      testApp.get('/test/invalid-permission', authenticateToken, requirePermission('invalid.permission'), (req, res) => {
        res.json({ success: true });
      });
      
      const response = await request(testApp)
        .get('/test/invalid-permission')
        .set('Authorization', `Bearer ${superAdminToken}`);
      
      expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe(ERROR_CODES.VALIDATION_ERROR);
    });
  });
});

module.exports = {
  createTestApp,
  superAdminToken,
  salesPersonToken,
  invalidRoleToken
};