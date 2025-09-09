const prisma = require('../config/database');
const { HTTP_STATUS, ERROR_CODES, ROLES, FORM_STATUS } = require('../config/constants');
const emailService = require('../utils/emailService');

/**
 * Submit survey form to ZBM for review (ABM only)
 * POST /survey-workflow/submit-to-zbm/:formId
 */
const submitToZBM = async (req, res) => {
  try {
    const { formId } = req.params;
    const userId = req.user.user_id;
    const userRole = req.user.role;

    // Validate form ID
    const formIdInt = parseInt(formId);
    if (isNaN(formIdInt) || formIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid form ID format'
        }
      });
    }

    // Only ABM can submit forms
    if (userRole !== ROLES.AREA_BUSINESS_MANAGER) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
          message: 'Only Area Business Managers can submit forms'
        }
      });
    }

    // Get the survey form with user details
    const surveyForm = await prisma.surveyForm.findFirst({
      where: { 
        form_id: formIdInt,
        user_id: userId // Ensure ABM owns the form
      },
      include: {
        user: {
          select: {
            user_id: true,
            name: true,
            email: true,
            assigned_zbm_id: true,
            assigned_zbm: {
              select: {
                user_id: true,
                name: true,
                email: true
              }
            }
          }
        },
        physician: {
          select: {
            name: true,
            specialty: true
          }
        },
        hospital: {
          select: {
            name: true,
            city: true
          }
        }
      }
    });

    if (!surveyForm) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.RECORD_NOT_FOUND,
          message: 'Survey form not found or you do not have permission to access it'
        }
      });
    }

    // Check if ABM has assigned ZBM
    if (!surveyForm.user.assigned_zbm_id) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'No Zonal Business Manager assigned to you. Please contact SuperAdmin.'
        }
      });
    }

    // Check current status
    if (surveyForm.status !== FORM_STATUS.DRAFT) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: `Form cannot be submitted. Current status: ${surveyForm.status}`
        }
      });
    }

    // Update form status to submitted to ZBM
    const updatedForm = await prisma.surveyForm.updateMany({
      where: { form_id: formIdInt },
      data: {
        status: FORM_STATUS.SUBMITTED_TO_ZBM,
        updated_at: new Date()
      }
    });

    // Send notification email to ZBM
    try {
      await emailService.sendFormSubmissionNotification(
        surveyForm.user.assigned_zbm,
        surveyForm.user,
        surveyForm,
        'ZBM_REVIEW'
      );
    } catch (emailError) {
      console.error('Failed to send ZBM notification email:', emailError);
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        form_id: formIdInt,
        status: FORM_STATUS.SUBMITTED_TO_ZBM,
        assigned_zbm: surveyForm.user.assigned_zbm,
        message: 'Form submitted to Zonal Business Manager for review'
      }
    });

  } catch (error) {
    console.error('Error submitting form to ZBM:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error submitting form to ZBM'
      }
    });
  }
};

/**
 * ZBM review and approve/reject form
 * POST /survey-workflow/zbm-review/:formId
 */
const zbmReviewForm = async (req, res) => {
  try {
    const { formId } = req.params;
    const { action, comments } = req.body; // action: 'approve' or 'reject'
    const userId = req.user.user_id;
    const userRole = req.user.role;

    // Validate inputs
    const formIdInt = parseInt(formId);
    if (isNaN(formIdInt) || formIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid form ID format'
        }
      });
    }

    if (!action || !['approve', 'reject'].includes(action)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Action must be either "approve" or "reject"'
        }
      });
    }

    // Only ZBM can review forms
    if (userRole !== ROLES.ZONAL_BUSINESS_MANAGER) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
          message: 'Only Zonal Business Managers can review forms'
        }
      });
    }

    // Get the survey form and verify ZBM assignment
    const surveyForm = await prisma.surveyForm.findFirst({
      where: { form_id: formIdInt },
      include: {
        user: {
          select: {
            user_id: true,
            name: true,
            email: true,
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

    // Verify ZBM is assigned to this form's creator
    if (surveyForm.user.assigned_zbm_id !== userId) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
          message: 'You can only review forms from your assigned Area Business Managers'
        }
      });
    }

    // Check current status
    const allowedStatuses = [FORM_STATUS.SUBMITTED_TO_ZBM, FORM_STATUS.UNDER_ZBM_REVIEW];
    if (!allowedStatuses.includes(surveyForm.status)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: `Form cannot be reviewed. Current status: ${surveyForm.status}`
        }
      });
    }

    // Determine new status based on action
    let newStatus;
    if (action === 'approve') {
      newStatus = FORM_STATUS.ZBM_APPROVED;
    } else {
      newStatus = FORM_STATUS.REJECTED_BY_ZBM;
    }

    // Update form with ZBM review
    const updatedForm = await prisma.surveyForm.updateMany({
      where: { form_id: formIdInt },
      data: {
        status: newStatus,
        zbm_reviewed_by: userId,
        zbm_reviewed_at: new Date(),
        zbm_comments: comments || null,
        updated_at: new Date()
      }
    });

    // Send notification emails
    try {
      if (action === 'approve') {
        // Notify Medical Advisor about new form for review
        const medicalAdvisor = await prisma.user.findFirst({
          where: { role: ROLES.MEDICAL_ADVISOR, isActive: true }
        });
        
        if (medicalAdvisor) {
          await emailService.sendFormSubmissionNotification(
            medicalAdvisor,
            surveyForm.user,
            surveyForm,
            'MA_REVIEW'
          );
        }
      }
      
      // Notify ABM about review result
      await emailService.sendReviewResultNotification(
        surveyForm.user,
        req.user,
        surveyForm,
        action,
        comments
      );
    } catch (emailError) {
      console.error('Failed to send notification emails:', emailError);
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        form_id: formIdInt,
        status: newStatus,
        action: action,
        reviewed_by: req.user.name,
        reviewed_at: new Date(),
        comments: comments,
        message: `Form ${action}d by Zonal Business Manager`
      }
    });

  } catch (error) {
    console.error('Error in ZBM review:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error processing ZBM review'
      }
    });
  }
};

/**
 * Medical Advisor final review and approve/reject form
 * POST /survey-workflow/ma-review/:formId
 */
const medicalAdvisorReviewForm = async (req, res) => {
  try {
    const { formId } = req.params;
    const { action, comments } = req.body; // action: 'approve' or 'reject'
    const userId = req.user.user_id;
    const userRole = req.user.role;

    // Validate inputs
    const formIdInt = parseInt(formId);
    if (isNaN(formIdInt) || formIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid form ID format'
        }
      });
    }

    if (!action || !['approve', 'reject'].includes(action)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Action must be either "approve" or "reject"'
        }
      });
    }

    // Only Medical Advisor can do final review
    if (userRole !== ROLES.MEDICAL_ADVISOR) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
          message: 'Only Medical Advisors can perform final review'
        }
      });
    }

    // Get the survey form
    const surveyForm = await prisma.surveyForm.findFirst({
      where: { form_id: formIdInt },
      include: {
        user: {
          select: {
            user_id: true,
            name: true,
            email: true,
            assigned_zbm: {
              select: {
                user_id: true,
                name: true,
                email: true
              }
            }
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

    // Check current status - form must be ZBM approved
    const allowedStatuses = [FORM_STATUS.ZBM_APPROVED, FORM_STATUS.SUBMITTED_TO_MA, FORM_STATUS.UNDER_MA_REVIEW];
    if (!allowedStatuses.includes(surveyForm.status)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: `Form cannot be reviewed. Current status: ${surveyForm.status}. Form must be approved by ZBM first.`
        }
      });
    }

    // Determine new status based on action
    let newStatus;
    if (action === 'approve') {
      newStatus = FORM_STATUS.FINAL_APPROVED;
    } else {
      newStatus = FORM_STATUS.REJECTED_BY_MA;
    }

    // Update form with Medical Advisor review
    const updatedForm = await prisma.surveyForm.updateMany({
      where: { form_id: formIdInt },
      data: {
        status: newStatus,
        ma_reviewed_by: userId,
        ma_reviewed_at: new Date(),
        ma_comments: comments || null,
        updated_at: new Date()
      }
    });

    // Send notification emails to ABM and ZBM
    try {
      await emailService.sendFinalReviewResultNotification(
        surveyForm.user,
        surveyForm.user.assigned_zbm,
        req.user,
        surveyForm,
        action,
        comments
      );
    } catch (emailError) {
      console.error('Failed to send notification emails:', emailError);
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        form_id: formIdInt,
        status: newStatus,
        action: action,
        reviewed_by: req.user.name,
        reviewed_at: new Date(),
        comments: comments,
        message: `Form ${action}d by Medical Advisor - Final decision`
      }
    });

  } catch (error) {
    console.error('Error in Medical Advisor review:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error processing Medical Advisor review'
      }
    });
  }
};

/**
 * Get forms for ZBM review
 * GET /survey-workflow/zbm-pending
 */
const getZBMPendingForms = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const userRole = req.user.role;

    if (userRole !== ROLES.ZONAL_BUSINESS_MANAGER) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
          message: 'Only Zonal Business Managers can access this endpoint'
        }
      });
    }

    // Get forms from assigned ABMs that are pending ZBM review
    const pendingForms = await prisma.surveyForm.findMany({
      where: {
        status: {
          in: [FORM_STATUS.SUBMITTED_TO_ZBM, FORM_STATUS.UNDER_ZBM_REVIEW]
        },
        user: {
          assigned_zbm_id: userId
        }
      },
      include: {
        user: {
          select: {
            user_id: true,
            name: true,
            email: true
          }
        },
        physician: {
          select: {
            name: true,
            specialty: true
          }
        },
        hospital: {
          select: {
            name: true,
            city: true,
            state: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: pendingForms,
      count: pendingForms.length
    });

  } catch (error) {
    console.error('Error fetching ZBM pending forms:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error fetching pending forms'
      }
    });
  }
};

/**
 * Get forms for Medical Advisor review
 * GET /survey-workflow/ma-pending
 */
const getMAPendingForms = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (userRole !== ROLES.MEDICAL_ADVISOR) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
          message: 'Only Medical Advisors can access this endpoint'
        }
      });
    }

    // Get forms that are ZBM approved and ready for Medical Advisor review
    const pendingForms = await prisma.surveyForm.findMany({
      where: {
        status: {
          in: [FORM_STATUS.ZBM_APPROVED, FORM_STATUS.SUBMITTED_TO_MA, FORM_STATUS.UNDER_MA_REVIEW]
        }
      },
      include: {
        user: {
          select: {
            user_id: true,
            name: true,
            email: true,
            assigned_zbm: {
              select: {
                name: true,
                email: true
              }
            }
          }
        },
        physician: {
          select: {
            name: true,
            specialty: true
          }
        },
        hospital: {
          select: {
            name: true,
            city: true,
            state: true
          }
        }
      },
      orderBy: {
        zbm_reviewed_at: 'desc'
      }
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: pendingForms,
      count: pendingForms.length
    });

  } catch (error) {
    console.error('Error fetching MA pending forms:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error fetching pending forms'
      }
    });
  }
};

module.exports = {
  submitToZBM,
  zbmReviewForm,
  medicalAdvisorReviewForm,
  getZBMPendingForms,
  getMAPendingForms
};