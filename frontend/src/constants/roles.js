// User roles - must match backend constants
export const ROLES = {
  SUPER_ADMIN: 'SuperAdmin',
  MEDICAL_ADVISOR: 'MedicalAdvisor',
  ZONAL_BUSINESS_MANAGER: 'ZonalBusinessManager',
  AREA_BUSINESS_MANAGER: 'SalesPerson' // Keeping SalesPerson for backward compatibility
};

// Form workflow statuses
export const FORM_STATUS = {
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

// Status display names
export const STATUS_DISPLAY_NAMES = {
  [FORM_STATUS.DRAFT]: 'Draft',
  [FORM_STATUS.SUBMITTED_TO_ZBM]: 'Submitted to ZBM',
  [FORM_STATUS.UNDER_ZBM_REVIEW]: 'Under ZBM Review',
  [FORM_STATUS.ZBM_APPROVED]: 'ZBM Approved',
  [FORM_STATUS.SUBMITTED_TO_MA]: 'Submitted to Medical Advisor',
  [FORM_STATUS.UNDER_MA_REVIEW]: 'Under Medical Advisor Review',
  [FORM_STATUS.FINAL_APPROVED]: 'Final Approved',
  [FORM_STATUS.REJECTED_BY_ZBM]: 'Rejected by ZBM',
  [FORM_STATUS.REJECTED_BY_MA]: 'Rejected by Medical Advisor'
};

// Status colors for UI
export const STATUS_COLORS = {
  [FORM_STATUS.DRAFT]: 'bg-gray-100 text-gray-800',
  [FORM_STATUS.SUBMITTED_TO_ZBM]: 'bg-blue-100 text-blue-800',
  [FORM_STATUS.UNDER_ZBM_REVIEW]: 'bg-yellow-100 text-yellow-800',
  [FORM_STATUS.ZBM_APPROVED]: 'bg-green-100 text-green-800',
  [FORM_STATUS.SUBMITTED_TO_MA]: 'bg-purple-100 text-purple-800',
  [FORM_STATUS.UNDER_MA_REVIEW]: 'bg-indigo-100 text-indigo-800',
  [FORM_STATUS.FINAL_APPROVED]: 'bg-emerald-100 text-emerald-800',
  [FORM_STATUS.REJECTED_BY_ZBM]: 'bg-red-100 text-red-800',
  [FORM_STATUS.REJECTED_BY_MA]: 'bg-red-100 text-red-800'
};

// Role display names
export const ROLE_DISPLAY_NAMES = {
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.MEDICAL_ADVISOR]: 'Medical Advisor',
  [ROLES.ZONAL_BUSINESS_MANAGER]: 'Zonal Business Manager',
  [ROLES.AREA_BUSINESS_MANAGER]: 'Area Business Manager'
};

// Dashboard routes for each role
export const ROLE_DASHBOARD_ROUTES = {
  [ROLES.SUPER_ADMIN]: '/admin/dashboard',
  [ROLES.MEDICAL_ADVISOR]: '/ma/dashboard',
  [ROLES.ZONAL_BUSINESS_MANAGER]: '/zbm/dashboard',
  [ROLES.AREA_BUSINESS_MANAGER]: '/salesperson'
};

// Permissions for UI components
export const UI_PERMISSIONS = {
  // Form actions
  CREATE_FORM: [ROLES.AREA_BUSINESS_MANAGER],
  EDIT_FORM: [ROLES.AREA_BUSINESS_MANAGER],
  SUBMIT_TO_ZBM: [ROLES.AREA_BUSINESS_MANAGER],
  ZBM_REVIEW: [ROLES.ZONAL_BUSINESS_MANAGER],
  MA_REVIEW: [ROLES.MEDICAL_ADVISOR],
  
  // User management
  MANAGE_USERS: [ROLES.SUPER_ADMIN],
  ASSIGN_ZBM: [ROLES.SUPER_ADMIN],
  
  // Data access
  VIEW_ALL_FORMS: [ROLES.SUPER_ADMIN, ROLES.MEDICAL_ADVISOR],
  VIEW_ASSIGNED_FORMS: [ROLES.ZONAL_BUSINESS_MANAGER],
  VIEW_OWN_FORMS: [ROLES.AREA_BUSINESS_MANAGER],
  
  // Analytics
  VIEW_ANALYTICS: [ROLES.SUPER_ADMIN, ROLES.MEDICAL_ADVISOR, ROLES.ZONAL_BUSINESS_MANAGER],
  EXPORT_DATA: [ROLES.SUPER_ADMIN, ROLES.MEDICAL_ADVISOR]
};

export default {
  ROLES,
  FORM_STATUS,
  STATUS_DISPLAY_NAMES,
  STATUS_COLORS,
  ROLE_DISPLAY_NAMES,
  ROLE_DASHBOARD_ROUTES,
  UI_PERMISSIONS
};