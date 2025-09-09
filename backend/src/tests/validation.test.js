const request = require('supertest');
const app = require('../app');
const { generateToken } = require('../utils/jwtUtils');
const { ROLES } = require('../config/constants');

// Mock user data for testing
const mockSuperAdmin = {
  user_id: '123e4567-e89b-12d3-a456-426614174000',
  email: 'admin@test.com',
  role: ROLES.SUPER_ADMIN
};

const mockSalesPerson = {
  user_id: '123e4567-e89b-12d3-a456-426614174001',
  email: 'sales@test.com',
  role: ROLES.SALES_PERSON
};

// Generate test tokens
const superAdminToken = generateToken(mockSuperAdmin);
const salesPersonToken = generateToken(mockSalesPerson);

describe('Validation Middleware Tests', () => {
  
  describe('Authentication Validation', () => {
    
    test('should reject invalid email format in checkEmail', async () => {
      const response = await request(app)
        .get('/auth/checkEmail')
        .query({ email: 'invalid-email' });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details).toContain('Invalid email format');
    });

    test('should reject missing email in checkEmail', async () => {
      const response = await request(app)
        .get('/auth/checkEmail');
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details).toContain('email is required');
    });

    test('should reject invalid login data', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'invalid-email',
          password: '123' // too short
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          'Invalid email format',
          'Password must be at least 6 characters long'
        ])
      );
    });

    test('should reject missing fields in registration', async () => {
      const response = await request(app)
        .post('/auth/register')
        .send({
          email: 'test@example.com'
          // missing firstName, lastName, password
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          'firstName is required',
          'lastName is required',
          'password is required'
        ])
      );
    });
  });

  describe('User Management Validation', () => {
    
    test('should reject invalid user creation data', async () => {
      const response = await request(app)
        .post('/users/create')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({
          email: 'invalid-email',
          name: '', // empty name
          role: 'InvalidRole',
          password: '123', // too short
          phone: 'invalid-phone'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          'Invalid email format',
          'Name is required and must be between 1-255 characters',
          'Role must be one of: SuperAdmin, SalesPerson',
          'Password must be at least 6 characters long',
          'Invalid phone number format'
        ])
      );
    });

    test('should reject invalid UUID in user approval', async () => {
      const response = await request(app)
        .post('/users/approve')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({
          user_id: 'invalid-uuid'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toContain('Invalid user ID format');
    });
  });

  describe('Physician Validation', () => {
    
    test('should reject invalid physician creation data', async () => {
      const response = await request(app)
        .post('/physicians/create')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({
          name: '', // empty name
          specialty: '', // empty specialty
          email: 'invalid-email',
          phone: 'invalid-phone'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          'Name is required and must be between 1-255 characters',
          'Specialty is required and must be between 1-255 characters',
          'Invalid email format',
          'Invalid phone number format'
        ])
      );
    });

    test('should reject invalid UUID in physician approval', async () => {
      const response = await request(app)
        .post('/physicians/approve')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({
          physician_id: 'invalid-uuid'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toContain('Invalid physician ID format');
    });
  });

  describe('Hospital Validation', () => {
    
    test('should reject invalid hospital creation data', async () => {
      const response = await request(app)
        .post('/hospitals/create')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({
          name: '', // empty name
          city: '', // empty city
          state: '', // empty state
          pincode: '12345', // invalid pincode (should be 6 digits)
          email: 'invalid-email',
          phone: 'invalid-phone'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          'Name is required and must be between 1-255 characters',
          'City is required and must be between 1-100 characters',
          'State is required and must be between 1-100 characters',
          'Pincode must be a 6-digit number',
          'Invalid email format',
          'Invalid phone number format'
        ])
      );
    });
  });

  describe('Survey Form Validation', () => {
    
    test('should reject missing required fields in survey form creation', async () => {
      const response = await request(app)
        .post('/surveyForms/create')
        .set('Authorization', `Bearer ${salesPersonToken}`)
        .send({
          // missing form_id, physician_id, hospital_id
          no_of_patients_in_month: 10
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          'form_id is required',
          'physician_id is required',
          'hospital_id is required'
        ])
      );
    });

    test('should reject invalid UUIDs in survey form creation', async () => {
      const response = await request(app)
        .post('/surveyForms/create')
        .set('Authorization', `Bearer ${salesPersonToken}`)
        .send({
          form_id: 'TEST-001',
          physician_id: 'invalid-uuid',
          hospital_id: 'invalid-uuid',
          no_of_patients_in_month: 10
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          'Invalid physician_id format',
          'Invalid hospital_id format'
        ])
      );
    });

    test('should reject invalid percentage values', async () => {
      const response = await request(app)
        .post('/surveyForms/create')
        .set('Authorization', `Bearer ${salesPersonToken}`)
        .send({
          form_id: 'TEST-001',
          physician_id: '123e4567-e89b-12d3-a456-426614174000',
          hospital_id: '123e4567-e89b-12d3-a456-426614174001',
          no_of_patients_in_month: 10,
          percentage_of_patients_getting_inj_cyclosporine: 150, // > 100
          percentage_of_patients_getting_tab_cyclosporine: -10, // < 0
          percentage_of_patients_getting_mmf: 'invalid' // not a number
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          'percentage_of_patients_getting_inj_cyclosporine must be a number between 0 and 100',
          'percentage_of_patients_getting_tab_cyclosporine must be a number between 0 and 100',
          'percentage_of_patients_getting_mmf must be a number between 0 and 100'
        ])
      );
    });

    test('should reject invalid count values', async () => {
      const response = await request(app)
        .post('/surveyForms/create')
        .set('Authorization', `Bearer ${salesPersonToken}`)
        .send({
          form_id: 'TEST-001',
          physician_id: '123e4567-e89b-12d3-a456-426614174000',
          hospital_id: '123e4567-e89b-12d3-a456-426614174001',
          no_of_patients_in_month: -5, // negative
          no_of_bmt_patients: 10.5, // not integer
          no_of_allo_patients: 'invalid' // not a number
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          'no_of_patients_in_month must be a non-negative integer',
          'no_of_bmt_patients must be a non-negative integer',
          'no_of_allo_patients must be a non-negative integer'
        ])
      );
    });

    test('should reject invalid status values', async () => {
      const response = await request(app)
        .post('/surveyForms/create')
        .set('Authorization', `Bearer ${salesPersonToken}`)
        .send({
          form_id: 'TEST-001',
          physician_id: '123e4567-e89b-12d3-a456-426614174000',
          hospital_id: '123e4567-e89b-12d3-a456-426614174001',
          no_of_patients_in_month: 10,
          status: 'invalid-status'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toContain('Status must be either "draft" or "submitted"');
    });

    test('should reject invalid time values', async () => {
      const response = await request(app)
        .post('/surveyForms/create')
        .set('Authorization', `Bearer ${salesPersonToken}`)
        .send({
          form_id: 'TEST-001',
          physician_id: '123e4567-e89b-12d3-a456-426614174000',
          hospital_id: '123e4567-e89b-12d3-a456-426614174001',
          no_of_patients_in_month: 10,
          average_time_to_engraftment_neutrophil: -5, // negative
          average_time_to_engraftment_platelet: 'invalid' // not a number
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          'average_time_to_engraftment_neutrophil must be a positive number',
          'average_time_to_engraftment_platelet must be a positive number'
        ])
      );
    });
  });

  describe('Survey Form Completeness Validation', () => {
    
    test('should reject submitted form without patient count', async () => {
      const response = await request(app)
        .post('/surveyForms/create')
        .set('Authorization', `Bearer ${salesPersonToken}`)
        .send({
          form_id: 'TEST-001',
          physician_id: '123e4567-e89b-12d3-a456-426614174000',
          hospital_id: '123e4567-e89b-12d3-a456-426614174001',
          status: 'submitted'
          // missing no_of_patients_in_month
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toContain('Number of patients in month is required for submitted forms');
    });

    test('should reject submitted form without patient types', async () => {
      const response = await request(app)
        .post('/surveyForms/create')
        .set('Authorization', `Bearer ${salesPersonToken}`)
        .send({
          form_id: 'TEST-001',
          physician_id: '123e4567-e89b-12d3-a456-426614174000',
          hospital_id: '123e4567-e89b-12d3-a456-426614174001',
          no_of_patients_in_month: 10,
          status: 'submitted'
          // all patient type counts are 0 or missing
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toContain('At least one patient type count must be specified for submitted forms');
    });

    test('should reject submitted form with inconsistent patient counts', async () => {
      const response = await request(app)
        .post('/surveyForms/create')
        .set('Authorization', `Bearer ${salesPersonToken}`)
        .send({
          form_id: 'TEST-001',
          physician_id: '123e4567-e89b-12d3-a456-426614174000',
          hospital_id: '123e4567-e89b-12d3-a456-426614174001',
          no_of_patients_in_month: 10,
          no_of_bmt_patients: 15, // exceeds total
          status: 'submitted'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toContain('Total patient type counts cannot exceed total number of patients in month');
    });

    test('should reject submitted form without treatment data', async () => {
      const response = await request(app)
        .post('/surveyForms/create')
        .set('Authorization', `Bearer ${salesPersonToken}`)
        .send({
          form_id: 'TEST-001',
          physician_id: '123e4567-e89b-12d3-a456-426614174000',
          hospital_id: '123e4567-e89b-12d3-a456-426614174001',
          no_of_patients_in_month: 10,
          no_of_bmt_patients: 5,
          status: 'submitted'
          // all treatment percentages are 0 or missing
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toContain('At least one treatment percentage should be specified for submitted forms');
    });
  });

  describe('Parameter Validation', () => {
    
    test('should reject invalid UUID in survey form retrieval', async () => {
      const response = await request(app)
        .get('/surveyForms/invalid-uuid')
        .set('Authorization', `Bearer ${salesPersonToken}`);
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toContain('Invalid survey form ID format');
    });
  });

  describe('Edge Cases', () => {
    
    test('should handle empty request body', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({});
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          'email is required',
          'password is required'
        ])
      );
    });

    test('should handle null values', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: null,
          password: null
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          'email is required',
          'password is required'
        ])
      );
    });

    test('should handle whitespace-only values', async () => {
      const response = await request(app)
        .post('/auth/register')
        .send({
          email: '   ',
          firstName: '   ',
          lastName: '   ',
          password: '   '
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          'email is required',
          'First name is required and must be between 1-100 characters',
          'Last name is required and must be between 1-100 characters',
          'password is required'
        ])
      );
    });
  });
});

module.exports = {
  mockSuperAdmin,
  mockSalesPerson,
  superAdminToken,
  salesPersonToken
};