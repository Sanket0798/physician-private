const { PERMISSIONS, HTTP_STATUS, ERROR_CODES } = require('../config/constants');

/**
 * Authorization middleware factory
 * Creates middleware that checks if user has permission for specific action
 * @param {string} permission - Permission key to check (e.g., 'users.create')
 * @returns {Function} - Express middleware function
 */
const requirePermission = (permission) => {
  return (req, res, next) => {
    try {
      // Check if user is authenticated (should be set by auth middleware)
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: {
            code: ERROR_CODES.TOKEN_INVALID,
            message: 'Authentication required'
          }
        });
      }
      
      // Check if permission exists in our permission mapping
      if (!PERMISSIONS[permission]) {
        return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
          success: false,
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'Invalid permission configuration'
          }
        });
      }
      
      // Check if user's role has the required permission
      const allowedRoles = PERMISSIONS[permission];
      const userRole = req.user.role;
      
      if (!allowedRoles.includes(userRole)) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          error: {
            code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
            message: 'Insufficient permissions to access this resource'
          }
        });
      }
      
      next();
    } catch (error) {
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: {
          code: ERROR_CODES.DATABASE_ERROR,
          message: 'Authorization check failed'
        }
      });
    }
  };
};

/**
 * Middleware to check if user has SuperAdmin role
 */
const requireSuperAdmin = requirePermission('users.getAll'); // Uses a SuperAdmin-only permission

/**
 * Middleware to check if user has Area Business Manager (SalesPerson) role or higher
 */
const requireAreaBusinessManager = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.TOKEN_INVALID,
          message: 'Authentication required'
        }
      });
    }
    
    const { ROLES } = require('../config/constants');
    const userRole = req.user.role;
    
    const allowedRoles = [
      ROLES.SUPER_ADMIN,
      ROLES.MEDICAL_ADVISOR,
      ROLES.ZONAL_BUSINESS_MANAGER,
      ROLES.AREA_BUSINESS_MANAGER
    ];
    
    if (!allowedRoles.includes(userRole)) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
          message: 'Insufficient permissions to access this resource'
        }
      });
    }
    
    next();
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Authorization check failed'
      }
    });
  }
};

/**
 * Middleware to check if user has Zonal Business Manager role or higher
 */
const requireZonalBusinessManager = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.TOKEN_INVALID,
          message: 'Authentication required'
        }
      });
    }
    
    const { ROLES } = require('../config/constants');
    const userRole = req.user.role;
    
    const allowedRoles = [
      ROLES.SUPER_ADMIN,
      ROLES.MEDICAL_ADVISOR,
      ROLES.ZONAL_BUSINESS_MANAGER
    ];
    
    if (!allowedRoles.includes(userRole)) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
          message: 'Insufficient permissions to access this resource'
        }
      });
    }
    
    next();
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Authorization check failed'
      }
    });
  }
};

/**
 * Middleware to check if user has Medical Advisor role or higher
 */
const requireMedicalAdvisor = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.TOKEN_INVALID,
          message: 'Authentication required'
        }
      });
    }
    
    const { ROLES } = require('../config/constants');
    const userRole = req.user.role;
    
    const allowedRoles = [
      ROLES.SUPER_ADMIN,
      ROLES.MEDICAL_ADVISOR
    ];
    
    if (!allowedRoles.includes(userRole)) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
          message: 'Insufficient permissions to access this resource'
        }
      });
    }
    
    next();
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Authorization check failed'
      }
    });
  }
};

/**
 * Resource ownership middleware
 * Checks if user owns the resource or has SuperAdmin privileges
 * @param {string} resourceUserIdField - Field name containing the resource owner's user_id
 */
const requireOwnershipOrSuperAdmin = (resourceUserIdField = 'user_id') => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: {
            code: ERROR_CODES.TOKEN_INVALID,
            message: 'Authentication required'
          }
        });
      }
      
      const { ROLES } = require('../config/constants');
      const userRole = req.user.role;
      const userId = req.user.user_id;
      
      // SuperAdmin can access any resource
      if (userRole === ROLES.SUPER_ADMIN) {
        return next();
      }
      
      // Check resource ownership
      const resourceUserId = req.params[resourceUserIdField] || req.body[resourceUserIdField];
      
      if (resourceUserId && resourceUserId !== userId) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          error: {
            code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
            message: 'You can only access your own resources'
          }
        });
      }
      
      next();
    } catch (error) {
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: {
          code: ERROR_CODES.DATABASE_ERROR,
          message: 'Authorization check failed'
        }
      });
    }
  };
};

/**
 * Workflow-specific middleware for survey form access
 * Checks if user can access survey form based on workflow status and role
 */
const requireSurveyFormAccess = (action = 'read') => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: {
            code: ERROR_CODES.TOKEN_INVALID,
            message: 'Authentication required'
          }
        });
      }
      
      const { ROLES, FORM_STATUS } = require('../config/constants');
      const { PrismaClient } = require('@prisma/client');
      const prisma = new PrismaClient();
      
      const userRole = req.user.role;
      const userId = req.user.user_id;
      const formId = req.params.formId || req.params.id;
      
      // SuperAdmin can access everything
      if (userRole === ROLES.SUPER_ADMIN) {
        return next();
      }
      
      // If no specific form ID, allow general access based on role
      if (!formId) {
        return next();
      }
      
      // Get the survey form to check status and ownership
      const surveyForm = await prisma.surveyForm.findFirst({
        where: { form_id: parseInt(formId) },
        include: {
          user: {
            select: {
              user_id: true,
              assigned_zbm_id: true
            }
          }
        }
      });
      
      if (!surveyForm) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          error: {
            code: ERROR_CODES.RECORD_NOT_FOUND,
            message: 'Survey form not found'
          }
        });
      }
      
      const formStatus = surveyForm.status;
      const formCreatorId = surveyForm.user_id;
      const assignedZbmId = surveyForm.user.assigned_zbm_id;
      
      // Role-based access control
      switch (userRole) {
        case ROLES.AREA_BUSINESS_MANAGER:
          // ABM can only access their own forms
          if (formCreatorId !== userId) {
            return res.status(HTTP_STATUS.FORBIDDEN).json({
              success: false,
              error: {
                code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
                message: 'You can only access your own survey forms'
              }
            });
          }
          break;
          
        case ROLES.ZONAL_BUSINESS_MANAGER:
          // ZBM can access forms from their assigned ABMs
          if (assignedZbmId !== userId) {
            return res.status(HTTP_STATUS.FORBIDDEN).json({
              success: false,
              error: {
                code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
                message: 'You can only access forms from your assigned Area Business Managers'
              }
            });
          }
          break;
          
        case ROLES.MEDICAL_ADVISOR:
          // Medical Advisor can access forms that have been approved by ZBM
          const allowedStatuses = [
            FORM_STATUS.ZBM_APPROVED,
            FORM_STATUS.SUBMITTED_TO_MA,
            FORM_STATUS.UNDER_MA_REVIEW,
            FORM_STATUS.FINAL_APPROVED,
            FORM_STATUS.REJECTED_BY_MA
          ];
          
          if (!allowedStatuses.includes(formStatus)) {
            return res.status(HTTP_STATUS.FORBIDDEN).json({
              success: false,
              error: {
                code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
                message: 'Form must be approved by ZBM before Medical Advisor review'
              }
            });
          }
          break;
      }
      
      await prisma.$disconnect();
      next();
      
    } catch (error) {
      console.error('Survey form access check failed:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: {
          code: ERROR_CODES.DATABASE_ERROR,
          message: 'Authorization check failed'
        }
      });
    }
  };
};

// Backward compatibility
const requireSalesPerson = requireAreaBusinessManager;

module.exports = {
  requirePermission,
  requireSuperAdmin,
  requireSalesPerson, // Backward compatibility
  requireAreaBusinessManager,
  requireZonalBusinessManager,
  requireMedicalAdvisor,
  requireOwnershipOrSuperAdmin,
  requireSurveyFormAccess
};