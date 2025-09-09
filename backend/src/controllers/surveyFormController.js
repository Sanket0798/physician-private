const prisma = require('../config/database');
const { HTTP_STATUS, ERROR_CODES, ROLES } = require('../config/constants');

/**
 * Create a new survey form
 * Only SalesPerson can create survey forms
 */
const createSurveyForm = async (req, res) => {
  try {
    const userId = req.user.user_id;
    console.log("Backend received request body:", req.body);
    console.log("OOP affordability from request:", req.body.oop_patients_with_affordability_percentage);
    const {
      physician_id,
      hospital_id,
      specialty,
      // Basic patient data
      no_of_patients_in_month = 0,
      no_of_bmt_patients = 0,
      oop_patients_with_affordability_percentage = 0,
      // Source of funds fields
      sof_oop_without_insurance = 0,
      sof_oop_with_insurance = 0,
      sof_cghs = 0,
      sof_esi = 0,
      sof_railways = 0,
      sof_echs = 0,
      sof_psus = 0,
      sof_state_government = 0,
      sof_defence = 0,
      // Patient distribution percentages
      pd_all_patients_percentage = 0,
      pd_other_hemat_malignancies_percentage = 0,
      pd_nhl_patients_percentage = 0,
      pd_glioblastomas_percentage = 0,
      pd_mm_patients_percentage = 0,
      pd_other_solid_tumours_percentage = 0,
      // ALL patients distribution
      all_patients_newly_diagnosed_percentage = 0,
      all_patients_relapsed_percentage = 0,
      all_patients_refractory_percentage = 0,
      all_patients_2nd_opinion_percentage = 0,
      all_patients_maintence_percentage = 0,
      // NHL patients distribution
      nhl_patients_newly_diagnosed_percentage = 0,
      nhl_patients_relapsed_percentage = 0,
      nhl_patients_refractory_percentage = 0,
      nhl_patients_2nd_opinion_percentage = 0,
      nhl_patients_maintenance_percentage = 0,
      // MM patients distribution
      mm_patients_newly_diagnosed_percentage = 0,
      mm_patients_relapsed_percentage = 0,
      mm_patients_refractory_percentage = 0,
      mm_patients_2nd_opinion_percentage = 0,
      mm_patients_maintenance_percentage = 0,
      // Other hemat malignancies distribution
      other_hemat_malignancies_newly_diagnosed_percentage = 0,
      other_hemat_malignancies_relapsed_percentage = 0,
      other_hemat_malignancies_refractory_percentage = 0,
      other_hemat_malignancies_2nd_opinion_percentage = 0,
      other_hemat_malignancies_maintenance_percentage = 0,
      // Glioblastomas distribution
      glioblastomas_newly_diagnosed_percentage = 0,
      glioblastomas_relapsed_percentage = 0,
      glioblastomas_refractory_percentage = 0,
      glioblastomas_2nd_opinion_percentage = 0,
      glioblastomas_maintenance_percentage = 0,
      // Other solid tumours distribution
      other_solid_tumours_newly_diagnosed_percentage = 0,
      other_solid_tumours_relapsed_percentage = 0,
      other_solid_tumours_refractory_percentage = 0,
      other_solid_tumours_2nd_opinion_percentage = 0,
      other_solid_tumours_maintenance_percentage = 0,
      // Age distribution
      age_distribution_all_patients_below_15 = 0,
      age_distribution_all_patients_above_15 = 0,
      age_distribution_nhl_patients_below_15 = 0,
      age_distribution_nhl_patients_above_15 = 0,
      // Form status and additional data
      status = 'draft',
      additional_insight = ""
    } = req.body;

    // Validation - required fields
    if (!physician_id || !hospital_id) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'physician_id and hospital_id are required fields'
        }
      });
    }

    // Use provided form_id or generate the next incremental form_id
    let form_id;
    if (req.body.form_id) {
      form_id = parseInt(req.body.form_id);
    } else {
      // Get the highest form_id from existing records and increment by 1
      const maxFormId = await prisma.surveyForm.findFirst({
        select: { form_id: true },
        orderBy: { form_id: 'desc' }
      });
      form_id = maxFormId ? maxFormId.form_id + 1 : 1;
    }

    // Validate ID format for form_id, physician_id and hospital_id (should be positive integers)
    const physicianIdInt = parseInt(physician_id);
    const hospitalIdInt = parseInt(hospital_id);

    if (isNaN(form_id) || form_id <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid form_id format. Expected positive integer'
        }
      });
    }

    if (isNaN(physicianIdInt) || physicianIdInt <= 0 || isNaN(hospitalIdInt) || hospitalIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid physician_id or hospital_id format. Expected positive integers'
        }
      });
    }

    // Validate status
    if (!['draft', 'submitted'].includes(status)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Status must be either "draft" or "submitted"'
        }
      });
    }

    // Validate percentage fields (0-100) for the new schema
    const percentageFields = [
      oop_patients_with_affordability_percentage,
      pd_all_patients_percentage,
      pd_other_hemat_malignancies_percentage,
      pd_nhl_patients_percentage,
      pd_glioblastomas_percentage,
      pd_mm_patients_percentage,
      pd_other_solid_tumours_percentage,
      all_patients_newly_diagnosed_percentage,
      all_patients_relapsed_percentage,
      all_patients_refractory_percentage,
      all_patients_2nd_opinion_percentage,
      all_patients_maintence_percentage,
      nhl_patients_newly_diagnosed_percentage,
      nhl_patients_relapsed_percentage,
      nhl_patients_refractory_percentage,
      nhl_patients_2nd_opinion_percentage,
      nhl_patients_maintenance_percentage,
      mm_patients_newly_diagnosed_percentage,
      mm_patients_relapsed_percentage,
      mm_patients_refractory_percentage,
      mm_patients_2nd_opinion_percentage,
      mm_patients_maintenance_percentage,
      other_hemat_malignancies_newly_diagnosed_percentage,
      other_hemat_malignancies_relapsed_percentage,
      other_hemat_malignancies_refractory_percentage,
      other_hemat_malignancies_2nd_opinion_percentage,
      other_hemat_malignancies_maintenance_percentage,
      glioblastomas_newly_diagnosed_percentage,
      glioblastomas_relapsed_percentage,
      glioblastomas_refractory_percentage,
      glioblastomas_2nd_opinion_percentage,
      glioblastomas_maintenance_percentage,
      other_solid_tumours_newly_diagnosed_percentage,
      other_solid_tumours_relapsed_percentage,
      other_solid_tumours_refractory_percentage,
      other_solid_tumours_2nd_opinion_percentage,
      other_solid_tumours_maintenance_percentage,
      age_distribution_all_patients_below_15,
      age_distribution_all_patients_above_15,
      age_distribution_nhl_patients_below_15,
      age_distribution_nhl_patients_above_15
    ];

    for (const percentage of percentageFields) {
      if (percentage < 0 || percentage > 100) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'Percentage fields must be between 0 and 100'
          }
        });
      }
    }

    // Validate count fields (non-negative integers)
    const countFields = [
      no_of_patients_in_month,
      no_of_bmt_patients,
      sof_oop_without_insurance,
      sof_oop_with_insurance,
      sof_cghs,
      sof_esi,
      sof_railways,
      sof_echs,
      sof_psus,
      sof_state_government,
      sof_defence
    ];

    for (const count of countFields) {
      if (!Number.isInteger(count) || count < 0) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'Count fields must be non-negative integers'
          }
        });
      }
    }

    // Verify physician exists and is active
    const physician = await prisma.physician.findUnique({
      where: { physician_id: physicianIdInt }
    });

    if (!physician) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.USER_NOT_FOUND,
          message: 'Physician not found'
        }
      });
    }

    if (!physician.isActive) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Physician is not active'
        }
      });
    }

    // Note: Specialty is only stored in the survey form, not updated in physician table

    // Verify hospital exists and is active
    const hospital = await prisma.hospital.findUnique({
      where: { hospital_id: hospitalIdInt }
    });

    if (!hospital) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.USER_NOT_FOUND,
          message: 'Hospital not found'
        }
      });
    }

    if (!hospital.isActive) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Hospital is not active'
        }
      });
    }

    // Create survey form data object
    const surveyFormData = {
      form_id,
      user_id: userId,
      physician_id: physicianIdInt,
      hospital_id: hospitalIdInt,
      specialty: specialty ? specialty.trim() : physician.specialty,
      // Basic patient data
      no_of_patients_in_month,
      no_of_bmt_patients,
      oop_patients_with_affordability_percentage,
      // Source of funds
      sof_oop_without_insurance,
      sof_oop_with_insurance,
      sof_cghs,
      sof_esi,
      sof_railways,
      sof_echs,
      sof_psus,
      sof_state_government,
      sof_defence,
      // Patient distribution percentages
      pd_all_patients_percentage,
      pd_other_hemat_malignancies_percentage,
      pd_nhl_patients_percentage,
      pd_glioblastomas_percentage,
      pd_mm_patients_percentage,
      pd_other_solid_tumours_percentage,
      // ALL patients distribution
      all_patients_newly_diagnosed_percentage,
      all_patients_relapsed_percentage,
      all_patients_refractory_percentage,
      all_patients_2nd_opinion_percentage,
      all_patients_maintence_percentage,
      // NHL patients distribution
      nhl_patients_newly_diagnosed_percentage,
      nhl_patients_relapsed_percentage,
      nhl_patients_refractory_percentage,
      nhl_patients_2nd_opinion_percentage,
      nhl_patients_maintenance_percentage,
      // MM patients distribution
      mm_patients_newly_diagnosed_percentage,
      mm_patients_relapsed_percentage,
      mm_patients_refractory_percentage,
      mm_patients_2nd_opinion_percentage,
      mm_patients_maintenance_percentage,
      // Other hemat malignancies distribution
      other_hemat_malignancies_newly_diagnosed_percentage,
      other_hemat_malignancies_relapsed_percentage,
      other_hemat_malignancies_refractory_percentage,
      other_hemat_malignancies_2nd_opinion_percentage,
      other_hemat_malignancies_maintenance_percentage,
      // Glioblastomas distribution
      glioblastomas_newly_diagnosed_percentage,
      glioblastomas_relapsed_percentage,
      glioblastomas_refractory_percentage,
      glioblastomas_2nd_opinion_percentage,
      glioblastomas_maintenance_percentage,
      // Other solid tumours distribution
      other_solid_tumours_newly_diagnosed_percentage,
      other_solid_tumours_relapsed_percentage,
      other_solid_tumours_refractory_percentage,
      other_solid_tumours_2nd_opinion_percentage,
      other_solid_tumours_maintenance_percentage,
      // Age distribution
      age_distribution_all_patients_below_15,
      age_distribution_all_patients_above_15,
      age_distribution_nhl_patients_below_15,
      age_distribution_nhl_patients_above_15,
      // Status and additional data
      status,
      additional_insight
    };

    // Create the survey form
    const surveyForm = await prisma.surveyForm.create({
      data: surveyFormData,
      include: {
        user: {
          select: {
            user_id: true,
            name: true,
            email: true,
            role: true
          }
        },
        physician: {
          select: {
            physician_id: true,
            name: true,
            specialty: true,
            email: true
          }
        },
        hospital: {
          select: {
            hospital_id: true,
            name: true,
            city: true,
            state: true
          }
        }
      }
    });

    const statusMessage = status === 'draft'
      ? 'Survey form saved as draft successfully'
      : 'Survey form submitted successfully';

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: statusMessage,
      data: surveyForm
    });
  } catch (error) {
    console.error('Error creating survey form:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to create survey form'
      }
    });
  }
};

/**
 * Get all survey forms
 * SuperAdmin can view all survey forms
 * SalesPerson can only view their own survey forms
 */
const getAllSurveyForms = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const userRole = req.user.role;

    // Build query based on user role
    const whereClause = userRole === ROLES.SUPER_ADMIN ? {} : { user_id: userId };

    const surveyForms = await prisma.surveyForm.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            user_id: true,
            name: true,
            email: true,
            role: true
          }
        },
        physician: {
          select: {
            physician_id: true,
            name: true,
            specialty: true,
            email: true
          }
        },
        hospital: {
          select: {
            hospital_id: true,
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
      data: surveyForms,
      count: surveyForms.length
    });
  } catch (error) {
    console.error('Error fetching survey forms:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to fetch survey forms'
      }
    });
  }
};

/**
 * Get a specific survey form by ID
 * SuperAdmin can view any survey form
 * SalesPerson can only view their own survey forms
 */
const getSurveyFormById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.user_id;
    const userRole = req.user.role;

    // Validate ID format (should be a positive integer)
    const surveyFormIdInt = parseInt(id);
    if (isNaN(surveyFormIdInt) || surveyFormIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid survey form ID format. Expected positive integer'
        }
      });
    }

    // Build query based on user role
    const whereClause = userRole === ROLES.SUPER_ADMIN
      ? { id: surveyFormIdInt }
      : { id: surveyFormIdInt, user_id: userId };

    const surveyForm = await prisma.surveyForm.findFirst({
      where: whereClause,
      include: {
        user: {
          select: {
            user_id: true,
            name: true,
            email: true,
            role: true
          }
        },
        physician: {
          select: {
            physician_id: true,
            name: true,
            specialty: true,
            email: true,
            phone: true
          }
        },
        hospital: {
          select: {
            hospital_id: true,
            name: true,
            address: true,
            city: true,
            state: true,
            pincode: true,
            email: true,
            phone: true
          }
        }
      }
    });

    if (!surveyForm) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.USER_NOT_FOUND,
          message: 'Survey form not found or access denied'
        }
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: surveyForm
    });
  } catch (error) {
    console.error('Error fetching survey form:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to fetch survey form'
      }
    });
  }
};

/**
 * Update a survey form (only for draft forms)
 * Only SalesPerson can update their own survey forms
 * Only draft forms can be updated
 */
const updateSurveyForm = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.user_id;

    // Validate ID format (should be a positive integer)
    const surveyFormIdInt = parseInt(id);
    if (isNaN(surveyFormIdInt) || surveyFormIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid survey form ID format. Expected positive integer'
        }
      });
    }

    // Find the survey form
    const existingSurveyForm = await prisma.surveyForm.findFirst({
      where: { id: surveyFormIdInt, user_id: userId }
    });

    if (!existingSurveyForm) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.USER_NOT_FOUND,
          message: 'Survey form not found or access denied'
        }
      });
    }

    // Check if form is in draft status
    if (existingSurveyForm.status !== 'draft') {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Only draft survey forms can be updated'
        }
      });
    }

    // Extract update data from request body
    const updateData = {};
    const allowedFields = [
      'form_id', 'physician_id', 'hospital_id', 'specialty',
      // Basic patient data
      'no_of_patients_in_month', 'no_of_bmt_patients', 'oop_patients_with_affordability_percentage',
      // Source of funds fields
      'sof_oop_without_insurance', 'sof_oop_with_insurance', 'sof_cghs', 'sof_esi',
      'sof_railways', 'sof_echs', 'sof_psus', 'sof_state_government', 'sof_defence',
      // Patient distribution percentages
      'pd_all_patients_percentage', 'pd_other_hemat_malignancies_percentage',
      'pd_nhl_patients_percentage', 'pd_glioblastomas_percentage',
      'pd_mm_patients_percentage', 'pd_other_solid_tumours_percentage',
      // ALL patients distribution
      'all_patients_newly_diagnosed_percentage', 'all_patients_relapsed_percentage',
      'all_patients_refractory_percentage', 'all_patients_2nd_opinion_percentage',
      'all_patients_maintence_percentage',
      // NHL patients distribution
      'nhl_patients_newly_diagnosed_percentage', 'nhl_patients_relapsed_percentage',
      'nhl_patients_refractory_percentage', 'nhl_patients_2nd_opinion_percentage',
      'nhl_patients_maintenance_percentage',
      // MM patients distribution
      'mm_patients_newly_diagnosed_percentage', 'mm_patients_relapsed_percentage',
      'mm_patients_refractory_percentage', 'mm_patients_2nd_opinion_percentage',
      'mm_patients_maintenance_percentage',
      // Other hemat malignancies distribution
      'other_hemat_malignancies_newly_diagnosed_percentage', 'other_hemat_malignancies_relapsed_percentage',
      'other_hemat_malignancies_refractory_percentage', 'other_hemat_malignancies_2nd_opinion_percentage',
      'other_hemat_malignancies_maintenance_percentage',
      // Glioblastomas distribution
      'glioblastomas_newly_diagnosed_percentage', 'glioblastomas_relapsed_percentage',
      'glioblastomas_refractory_percentage', 'glioblastomas_2nd_opinion_percentage',
      'glioblastomas_maintenance_percentage',
      // Other solid tumours distribution
      'other_solid_tumours_newly_diagnosed_percentage', 'other_solid_tumours_relapsed_percentage',
      'other_solid_tumours_refractory_percentage', 'other_solid_tumours_2nd_opinion_percentage',
      'other_solid_tumours_maintenance_percentage',
      // Age distribution
      'age_distribution_all_patients_below_15', 'age_distribution_all_patients_above_15',
      'age_distribution_nhl_patients_below_15', 'age_distribution_nhl_patients_above_15',
      // Status and additional data
      'status', 'additional_insight'
    ];

    // Build update data object with only provided fields
    for (const field of allowedFields) {
      if (req.body.hasOwnProperty(field)) {
        updateData[field] = req.body[field];
      }
    }

    // Validate status if provided
    if (updateData.status && !['draft', 'submitted'].includes(updateData.status)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Status must be either "draft" or "submitted"'
        }
      });
    }

    // Validate IDs if provided (should be positive integers)
    if (updateData.form_id) {
      const formIdInt = parseInt(updateData.form_id);
      if (isNaN(formIdInt) || formIdInt <= 0) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'Invalid form_id format. Expected positive integer'
          }
        });
      }
      updateData.form_id = formIdInt;
    }

    if (updateData.physician_id) {
      const physicianIdInt = parseInt(updateData.physician_id);
      if (isNaN(physicianIdInt) || physicianIdInt <= 0) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'Invalid physician_id format. Expected positive integer'
          }
        });
      }
      updateData.physician_id = physicianIdInt;
    }

    if (updateData.hospital_id) {
      const hospitalIdInt = parseInt(updateData.hospital_id);
      if (isNaN(hospitalIdInt) || hospitalIdInt <= 0) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'Invalid hospital_id format. Expected positive integer'
          }
        });
      }
      updateData.hospital_id = hospitalIdInt;
    }

    // Handle specialty update - only update in survey form, not in physician table
    if (updateData.specialty) {
      updateData.specialty = updateData.specialty.trim();
    }

    // Update the survey form
    const updatedSurveyForm = await prisma.surveyForm.update({
      where: { id: surveyFormIdInt },
      data: updateData,
      include: {
        user: {
          select: {
            user_id: true,
            name: true,
            email: true,
            role: true
          }
        },
        physician: {
          select: {
            physician_id: true,
            name: true,
            specialty: true,
            email: true
          }
        },
        hospital: {
          select: {
            hospital_id: true,
            name: true,
            city: true,
            state: true
          }
        }
      }
    });

    const statusMessage = updateData.status === 'submitted'
      ? 'Survey form submitted successfully'
      : 'Survey form updated successfully';

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: statusMessage,
      data: updatedSurveyForm
    });
  } catch (error) {
    console.error('Error updating survey form:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to update survey form'
      }
    });
  }
};

/**
 * Delete a specific survey form by ID
 * Only SalesPerson can delete their own survey forms
 */
const deleteSurveyFormById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.user_id;

    // Validate ID format (should be a positive integer)
    const surveyFormIdInt = parseInt(id);
    if (isNaN(surveyFormIdInt) || surveyFormIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid survey form ID format. Expected positive integer'
        }
      });
    }

    // Find and delete the survey form (only if it belongs to the user)
    const deletedSurvey = await prisma.surveyForm.deleteMany({
      where: {
        id: surveyFormIdInt,
        user_id: userId // Ensure user can only delete their own surveys
      }
    });

    if (deletedSurvey.count === 0) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.USER_NOT_FOUND,
          message: 'Survey form not found or access denied'
        }
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: `Survey form with ID ${id} deleted successfully`,
      data: { deletedCount: deletedSurvey.count }
    });
  } catch (error) {
    console.error('Error deleting survey form:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to delete survey form'
      }
    });
  }
};

/**
 * Delete all survey forms with a specific form_id
 * Used when updating an existing draft to replace all hospitals
 */
const deleteSurveyFormsByFormId = async (req, res) => {
  try {
    const { formId } = req.params;
    const userId = req.user.user_id;

    if (!formId) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'form_id is required'
        }
      });
    }

    // Delete all survey forms with the specified form_id that belong to the user
    const deletedSurveys = await prisma.surveyForm.deleteMany({
      where: {
        form_id: formId,
        user_id: userId // Ensure user can only delete their own surveys
      }
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: `Deleted ${deletedSurveys.count} survey forms with form_id: ${formId}`,
      data: { deletedCount: deletedSurveys.count }
    });
  } catch (error) {
    console.error('Error deleting survey forms by form_id:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to delete survey forms'
      }
    });
  }
};

module.exports = {
  createSurveyForm,
  getAllSurveyForms,
  getSurveyFormById,
  updateSurveyForm,
  deleteSurveyFormById,
  deleteSurveyFormsByFormId
};