// User roles
const ROLES = {
  SUPER_ADMIN: 'SuperAdmin',
  MEDICAL_ADVISOR: 'MedicalAdvisor',
  ZONAL_BUSINESS_MANAGER: 'ZonalBusinessManager',
  AREA_BUSINESS_MANAGER: 'SalesPerson' // Keeping SalesPerson for backward compatibility, but it's ABM
};

// JWT configuration
const JWT_CONFIG = {
  SECRET: process.env.JWT_SECRET || 'your-secret-key',
  EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h'
};

// Permission mapping for role-based access control
const PERMISSIONS = {
  // User management permissions
  'users.getAll': [ROLES.SUPER_ADMIN],
  'users.create': [ROLES.SUPER_ADMIN],
  'users.approve': [ROLES.SUPER_ADMIN],
  'users.resetPassword': [ROLES.SUPER_ADMIN, ROLES.MEDICAL_ADVISOR, ROLES.ZONAL_BUSINESS_MANAGER, ROLES.AREA_BUSINESS_MANAGER],
  'users.assignZBM': [ROLES.SUPER_ADMIN], // New permission for assigning ZBM to ABM
  
  // Physician management permissions
  'physicians.getAll': [ROLES.SUPER_ADMIN, ROLES.MEDICAL_ADVISOR, ROLES.ZONAL_BUSINESS_MANAGER, ROLES.AREA_BUSINESS_MANAGER],
  'physicians.create': [ROLES.SUPER_ADMIN, ROLES.ZONAL_BUSINESS_MANAGER, ROLES.AREA_BUSINESS_MANAGER],
  'physicians.approve': [ROLES.SUPER_ADMIN],
  'physicians.update': [ROLES.SUPER_ADMIN],
  
  // Hospital management permissions
  'hospitals.getAll': [ROLES.SUPER_ADMIN, ROLES.MEDICAL_ADVISOR, ROLES.ZONAL_BUSINESS_MANAGER, ROLES.AREA_BUSINESS_MANAGER],
  'hospitals.create': [ROLES.SUPER_ADMIN, ROLES.ZONAL_BUSINESS_MANAGER, ROLES.AREA_BUSINESS_MANAGER],
  'hospitals.approve': [ROLES.SUPER_ADMIN],
  'hospitals.update': [ROLES.SUPER_ADMIN],
  
  // Survey form permissions - Enhanced workflow
  'surveyForms.create': [ROLES.AREA_BUSINESS_MANAGER], // ABM creates forms
  'surveyForms.getAll': [ROLES.SUPER_ADMIN, ROLES.MEDICAL_ADVISOR, ROLES.ZONAL_BUSINESS_MANAGER, ROLES.AREA_BUSINESS_MANAGER],
  'surveyForms.getById': [ROLES.SUPER_ADMIN, ROLES.MEDICAL_ADVISOR, ROLES.ZONAL_BUSINESS_MANAGER, ROLES.AREA_BUSINESS_MANAGER],
  'surveyForms.update': [ROLES.AREA_BUSINESS_MANAGER], // ABM can edit their own forms
  'surveyForms.delete': [ROLES.SUPER_ADMIN, ROLES.AREA_BUSINESS_MANAGER],
  'surveyForms.submit': [ROLES.AREA_BUSINESS_MANAGER], // ABM submits to ZBM
  
  // New workflow permissions
  'surveyForms.reviewByZBM': [ROLES.ZONAL_BUSINESS_MANAGER], // ZBM reviews and edits
  'surveyForms.approveByZBM': [ROLES.ZONAL_BUSINESS_MANAGER], // ZBM approves to Medical Advisor
  'surveyForms.reviewByMA': [ROLES.MEDICAL_ADVISOR], // Medical Advisor reviews and edits
  'surveyForms.finalApprove': [ROLES.MEDICAL_ADVISOR], // Medical Advisor final approval
  
  // Analytics and reporting
  'analytics.view': [ROLES.SUPER_ADMIN, ROLES.MEDICAL_ADVISOR, ROLES.ZONAL_BUSINESS_MANAGER],
  'analytics.export': [ROLES.SUPER_ADMIN, ROLES.MEDICAL_ADVISOR],
  
  // Role management
  'roles.manage': [ROLES.SUPER_ADMIN]
};

// HTTP status codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
};

// Form workflow statuses
const FORM_STATUS = {
  DRAFT: 'draft',
  SUBMITTED_TO_ZBM: 'submitted_to_zbm',
  UNDER_ZBM_REVIEW: 'under_zbm_review',
  ZBM_APPROVED: 'zbm_approved',
  SUBMITTED_TO_MA: 'submitted_to_ma',
  UNDER_MA_REVIEW: 'under_ma_review',
  FINAL_APPROVED: 'final_approved',
  REJECTED_BY_ZBM: 'rejected_by_zbm',
  REJECTED_BY_MA: 'rejected_by_ma'
};

// Error codes
const ERROR_CODES = {
  // Authentication errors
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  
  // User errors
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  EMAIL_EXISTS: 'EMAIL_EXISTS',
  USER_NOT_ACTIVE: 'USER_NOT_ACTIVE',
  
  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  REQUIRED_FIELD_MISSING: 'REQUIRED_FIELD_MISSING',
  INVALID_FORMAT: 'INVALID_FORMAT',
  
  // Database errors
  DATABASE_ERROR: 'DATABASE_ERROR',
  DATABASE_CONNECTION_ERROR: 'DATABASE_CONNECTION_ERROR',
  DATABASE_TIMEOUT: 'DATABASE_TIMEOUT',
  DUPLICATE_ENTRY: 'DUPLICATE_ENTRY',
  RECORD_NOT_FOUND: 'RECORD_NOT_FOUND',
  FOREIGN_KEY_VIOLATION: 'FOREIGN_KEY_VIOLATION',
  REQUIRED_RELATION_VIOLATION: 'REQUIRED_RELATION_VIOLATION',
  VALUE_TOO_LONG: 'VALUE_TOO_LONG',
  CONSTRAINT_FAILED: 'CONSTRAINT_FAILED',
  
  // Email errors
  EMAIL_SEND_FAILED: 'EMAIL_SEND_FAILED',
  INVALID_TOKEN: 'INVALID_TOKEN',
  MISSING_FIELDS: 'MISSING_FIELDS',
  
  // General errors
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  ROUTE_NOT_FOUND: 'ROUTE_NOT_FOUND',
  METHOD_NOT_ALLOWED: 'METHOD_NOT_ALLOWED'
};

module.exports = {
  ROLES,
  JWT_CONFIG,
  PERMISSIONS,
  FORM_STATUS,
  HTTP_STATUS,
  ERROR_CODES
};