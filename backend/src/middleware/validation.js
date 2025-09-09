const { HTTP_STATUS, ERROR_CODES, ROLES } = require('../config/constants');

// Validation patterns
const VALIDATION_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  HOSPITAL_ID: /^[1-9]\d*$/, // Positive integer
  PHYSICIAN_ID: /^[1-9]\d*$/, // Positive integer
  USER_ID: /^[1-9]\d*$/, // Positive integer
  SURVEY_FORM_ID: /^[1-9]\d*$/, // Positive integer
  PHONE: /^[\+]?[1-9][\d]{0,15}$/,
  PERCENTAGE: /^(100(\.0+)?|[0-9]?[0-9](\.[0-9]+)?)$/,
  POSITIVE_INTEGER: /^[0-9]+$/,
  NON_NEGATIVE_INTEGER: /^[0-9]*$/
};

// Field validation rules
const FIELD_RULES = {
  // Common field validations
  email: {
    required: true,
    pattern: VALIDATION_PATTERNS.EMAIL,
    message: 'Invalid email format'
  },
  password: {
    required: true,
    minLength: 6,
    message: 'Password must be at least 6 characters long'
  },
  name: {
    required: true,
    minLength: 1,
    maxLength: 255,
    message: 'Name is required and must be between 1-255 characters'
  },
  phone: {
    required: false,
    pattern: VALIDATION_PATTERNS.PHONE,
    message: 'Invalid phone number format'
  },
  role: {
    required: true,
    enum: Object.values(ROLES),
    message: `Role must be one of: ${Object.values(ROLES).join(', ')}`
  },
  user_id: {
    required: true,
    pattern: VALIDATION_PATTERNS.USER_ID,
    message: 'Invalid user ID format. Expected positive integer'
  },
  physician_id: {
    required: true,
    pattern: VALIDATION_PATTERNS.PHYSICIAN_ID,
    message: 'Invalid physician ID format. Expected positive integer'
  },
  hospital_id: {
    required: true,
    pattern: VALIDATION_PATTERNS.HOSPITAL_ID,
    message: 'Invalid hospital ID format. Expected positive integer'
  },
  form_id: {
    required: true,
    minLength: 1,
    maxLength: 100,
    message: 'Form ID is required and must be between 1-100 characters'
  },
  status: {
    required: false,
    enum: ['draft', 'submitted'],
    message: 'Status must be either "draft" or "submitted"'
  },
  // Physician fields
  specialty: {
    required: true,
    minLength: 1,
    maxLength: 255,
    message: 'Specialty is required and must be between 1-255 characters'
  },
  // Hospital fields
  address: {
    required: false,
    maxLength: 500,
    message: 'Address must be less than 500 characters'
  },
  city: {
    required: true,
    minLength: 1,
    maxLength: 100,
    message: 'City is required and must be between 1-100 characters'
  },
  state: {
    required: true,
    minLength: 1,
    maxLength: 100,
    message: 'State is required and must be between 1-100 characters'
  },
  pincode: {
    required: true,
    pattern: /^[0-9]{6}$/,
    message: 'Pincode must be a 6-digit number'
  }
};

/**
 * Validate a single field value against its rules
 */
const validateField = (fieldName, value, rules) => {
  const errors = [];

  // Check if field is required
  if (rules.required && (value === undefined || value === null || value === '')) {
    errors.push(`${fieldName} is required`);
    return errors;
  }

  // Skip further validation if field is not required and empty
  if (!rules.required && (value === undefined || value === null || value === '')) {
    return errors;
  }

  // Convert value to string for pattern matching
  const stringValue = String(value).trim();

  // Check minimum length
  if (rules.minLength && stringValue.length < rules.minLength) {
    errors.push(`${fieldName} must be at least ${rules.minLength} characters long`);
  }

  // Check maximum length
  if (rules.maxLength && stringValue.length > rules.maxLength) {
    errors.push(`${fieldName} must be less than ${rules.maxLength} characters long`);
  }

  // Check pattern
  if (rules.pattern && !rules.pattern.test(stringValue)) {
    errors.push(rules.message || `${fieldName} format is invalid`);
  }

  // Check enum values
  if (rules.enum && !rules.enum.includes(value)) {
    errors.push(rules.message || `${fieldName} must be one of: ${rules.enum.join(', ')}`);
  }

  return errors;
};

/**
 * Validate percentage fields (0-100 range)
 */
const validatePercentage = (fieldName, value) => {
  if (value === undefined || value === null) return [];
  
  const numValue = Number(value);
  if (isNaN(numValue) || numValue < 0 || numValue > 100) {
    return [`${fieldName} must be a number between 0 and 100`];
  }
  return [];
};

/**
 * Validate integer fields (non-negative)
 */
const validateNonNegativeInteger = (fieldName, value) => {
  if (value === undefined || value === null) return [];
  
  const numValue = Number(value);
  if (!Number.isInteger(numValue) || numValue < 0) {
    return [`${fieldName} must be a non-negative integer`];
  }
  return [];
};

/**
 * Validate positive number fields
 */
const validatePositiveNumber = (fieldName, value) => {
  if (value === undefined || value === null) return [];
  
  const numValue = Number(value);
  if (isNaN(numValue) || numValue < 0) {
    return [`${fieldName} must be a positive number`];
  }
  return [];
};

/**
 * Generic validation middleware factory
 */
const validateFields = (fieldRules) => {
  return (req, res, next) => {
    const errors = [];
    const data = { ...req.body, ...req.query, ...req.params };

    // Validate each field according to its rules
    for (const [fieldName, rules] of Object.entries(fieldRules)) {
      const fieldErrors = validateField(fieldName, data[fieldName], rules);
      errors.push(...fieldErrors);
    }

    if (errors.length > 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Validation failed',
          details: errors
        }
      });
    }

    next();
  };
};

/**
 * Authentication validation middleware
 */
const validateAuth = {
  checkEmail: validateFields({
    email: FIELD_RULES.email
  }),
  
  login: validateFields({
    email: FIELD_RULES.email,
    password: FIELD_RULES.password
  }),
  
  register: validateFields({
    email: FIELD_RULES.email,
    firstName: {
      required: true,
      minLength: 1,
      maxLength: 100,
      message: 'First name is required and must be between 1-100 characters'
    },
    lastName: {
      required: true,
      minLength: 1,
      maxLength: 100,
      message: 'Last name is required and must be between 1-100 characters'
    },
    password: FIELD_RULES.password,
    role: {
      required: false,
      enum: ['SalesPerson'],
      message: 'Role must be SalesPerson for registration requests'
    }
  }),

  forgotPassword: validateFields({
    email: FIELD_RULES.email
  }),

  resetPassword: validateFields({
    token: {
      required: true,
      minLength: 1,
      message: 'Reset token is required'
    },
    password: FIELD_RULES.password
  })
};

/**
 * User management validation middleware
 */
const validateUser = {
  create: validateFields({
    email: FIELD_RULES.email,
    name: FIELD_RULES.name,
    phone: FIELD_RULES.phone,
    role: FIELD_RULES.role,
    password: FIELD_RULES.password
  }),
  
  approve: validateFields({
    user_id: FIELD_RULES.user_id
  }),
  
  resetPassword: validateFields({
    user_id: FIELD_RULES.user_id,
    newPassword: FIELD_RULES.password
  })
};

/**
 * Physician validation middleware
 */
const validatePhysician = {
  create: validateFields({
    name: FIELD_RULES.name,
    specialty: {
      required: false,
      minLength: 1,
      maxLength: 255,
      message: 'Specialty must be between 1-255 characters'
    },
    email: {
      required: false,
      pattern: VALIDATION_PATTERNS.EMAIL,
      message: 'Invalid email format'
    },
    phone: {
      required: false,
      pattern: VALIDATION_PATTERNS.PHONE,
      message: 'Invalid phone number format'
    }
  }),
  
  approve: validateFields({
    physician_id: FIELD_RULES.physician_id
  })
};

/**
 * Hospital validation middleware
 */
const validateHospital = {
  create: validateFields({
    name: FIELD_RULES.name,
    address: {
      required: false,
      maxLength: 500,
      message: 'Address must be less than 500 characters'
    },
    city: {
      required: false,
      minLength: 1,
      maxLength: 100,
      message: 'City must be between 1-100 characters'
    },
    state: {
      required: false,
      minLength: 1,
      maxLength: 100,
      message: 'State must be between 1-100 characters'
    },
    pincode: {
      required: false,
      pattern: /^[0-9]{6}$/,
      message: 'Pincode must be a 6-digit number'
    },
    email: {
      required: false,
      pattern: VALIDATION_PATTERNS.EMAIL,
      message: 'Invalid email format'
    },
    phone: {
      required: false,
      pattern: VALIDATION_PATTERNS.PHONE,
      message: 'Invalid phone number format'
    }
  }),
  
  approve: validateFields({
    hospital_id: FIELD_RULES.hospital_id
  })
};/**

 * Survey form validation middleware
 */
const validateSurveyForm = {
  create: validateFields({
    physician_id: FIELD_RULES.physician_id,
    hospital_id: FIELD_RULES.hospital_id,
  }),

  update: (req, res, next) => {
    const errors = [];
    const data = req.body;
    const { id } = req.params;

    // Validate survey form ID
    if (!VALIDATION_PATTERNS.SURVEY_FORM_ID.test(String(id))) {
      errors.push('Invalid survey form ID format. Expected positive integer');
    }

    // Validate ID formats if provided
    if (data.physician_id && !VALIDATION_PATTERNS.PHYSICIAN_ID.test(String(data.physician_id))) {
      errors.push('Invalid physician_id format. Expected positive integer');
    }
    if (data.hospital_id && !VALIDATION_PATTERNS.HOSPITAL_ID.test(String(data.hospital_id))) {
      errors.push('Invalid hospital_id format. Expected positive integer');
    }

    // Validate form_id if provided
    if (data.form_id && (typeof data.form_id !== 'string' || data.form_id.trim().length === 0)) {
      errors.push('form_id must be a non-empty string');
    }

    // Validate status if provided
    if (data.status && !['draft', 'submitted'].includes(data.status)) {
      errors.push('Status must be either "draft" or "submitted"');
    }

    // Validate count fields if provided
    const countFields = [
      'no_of_patients_in_month', 'no_of_bmt_patients', 'no_of_allo_patients',
      'no_of_auto_patients', 'no_of_paed_patients', 'no_of_aml_patients',
      'no_of_all_patients', 'no_of_cml_patients', 'no_of_cll_patients',
      'no_of_mm_patients', 'no_of_lymphoma_patients', 'no_of_solid_tumor_patients',
      'no_of_other_patients'
    ];

    for (const field of countFields) {
      if (data[field] !== undefined) {
        const fieldErrors = validateNonNegativeInteger(field, data[field]);
        errors.push(...fieldErrors);
      }
    }

    // Validate percentage fields if provided
    const percentageFields = [
      'oop_patients_with_affordability_percentage',
      'percentage_of_patients_getting_inj_cyclosporine',
      'percentage_of_patients_getting_tab_cyclosporine',
      'percentage_of_patients_getting_inj_tacrolimus',
      'percentage_of_patients_getting_tab_tacrolimus',
      'percentage_of_patients_getting_mmf',
      'percentage_of_patients_getting_sirolimus',
      'percentage_of_patients_getting_steroids',
      'percentage_of_patients_getting_azathioprine',
      'percentage_of_patients_getting_methotrexate',
      'percentage_of_patients_getting_other_drugs',
      'percentage_of_patients_on_prophylaxis_antifungal',
      'percentage_of_patients_on_prophylaxis_antibacterial',
      'percentage_of_patients_on_prophylaxis_antiviral',
      'percentage_of_patients_on_prophylaxis_pcp',
      'percentage_of_patients_monitored_drug_levels',
      'percentage_of_patients_getting_bk_virus_monitoring',
      'percentage_of_patients_getting_cmv_monitoring',
      'percentage_of_patients_getting_ebv_monitoring',
      'percentage_of_patients_developing_acute_gvhd',
      'percentage_of_patients_developing_chronic_gvhd',
      'percentage_of_patients_with_skin_gvhd',
      'percentage_of_patients_with_git_gvhd',
      'percentage_of_patients_with_liver_gvhd',
      'percentage_of_patients_with_lung_gvhd',
      'percentage_of_patients_with_eye_gvhd',
      'percentage_of_patients_with_oral_gvhd',
      'percentage_of_patients_responding_to_steroids',
      'percentage_of_patients_requiring_second_line',
      'percentage_of_patients_requiring_third_line',
      'percentage_of_patients_with_primary_graft_failure',
      'percentage_of_patients_with_secondary_gvhd_failure',
      'overall_survival_at_100_days',
      'overall_survival_at_1_year',
      'disease_free_survival_at_100_days',
      'disease_free_survival_at_1_year',
      'transplant_related_mortality_at_100_days',
      'transplant_related_mortality_at_1_year'
    ];

    for (const field of percentageFields) {
      if (data[field] !== undefined) {
        const fieldErrors = validatePercentage(field, data[field]);
        errors.push(...fieldErrors);
      }
    }

    // Validate time fields if provided
    const timeFields = [
      'average_time_to_engraftment_neutrophil',
      'average_time_to_engraftment_platelet'
    ];

    for (const field of timeFields) {
      if (data[field] !== undefined) {
        const fieldErrors = validatePositiveNumber(field, data[field]);
        errors.push(...fieldErrors);
      }
    }

    if (errors.length > 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Survey form validation failed',
          details: errors
        }
      });
    }

    next();
  },

  getById: validateFields({
    id: {
      required: true,
      pattern: VALIDATION_PATTERNS.SURVEY_FORM_ID,
      message: 'Invalid survey form ID format. Expected positive integer'
    }
  })
};

/**
 * Business logic validation for survey form completeness
 */
const validateSurveyFormCompleteness = (req, res, next) => {
  const data = req.body;
  const errors = [];

  // Only validate completeness if status is 'submitted'
  if (data.status !== 'submitted') {
    return next();
  }

  // Check if basic patient information is provided
  if (!data.no_of_patients_in_month || data.no_of_patients_in_month === 0) {
    errors.push('Number of patients in month is required for submitted forms');
  }

  // Basic validation for submitted forms - just ensure we have basic patient data
  if (!data.no_of_bmt_patients && data.no_of_bmt_patients !== 0) {
    // BMT patients can be 0, but should be specified
  }

  // Check if patient distribution percentages add up to 100%
  const patientDistributionPercentages = [
    data.pd_all_patients_percentage || 0,
    data.pd_other_hemat_malignancies_percentage || 0,
    data.pd_nhl_patients_percentage || 0,
    data.pd_glioblastomas_percentage || 0,
    data.pd_mm_patients_percentage || 0,
    data.pd_other_solid_tumours_percentage || 0
  ];

  const totalPatientDistribution = patientDistributionPercentages.reduce((sum, pct) => sum + pct, 0);
  if (totalPatientDistribution > 100) {
    errors.push('Total patient distribution percentages cannot exceed 100%');
  }

  // Check if source of funds add up logically
  const sourceFunds = [

    data.sof_oop_without_insurance || 0,
    data.sof_oop_with_insurance || 0,
    data.sof_cghs || 0,
    data.sof_esi || 0,
    data.sof_railways || 0,
    data.sof_echs || 0,
    data.sof_psus || 0,
    data.sof_state_government || 0,
    data.sof_defence || 0
  ];

  const totalSourceFunds = sourceFunds.reduce((sum, count) => sum + count, 0);
  if (totalSourceFunds > (data.no_of_patients_in_month || 0)) {
    errors.push('Total source of funds cannot exceed total number of patients in month');
  }

  if (errors.length > 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: {
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Survey form completeness validation failed',
        details: errors
      }
    });
  }

  next();
};

/**
 * Validation for URL parameters
 */
const validateParams = {
  uuid: (paramName) => (req, res, next) => {
    const value = req.params[paramName];
    if (!value || !VALIDATION_PATTERNS.UUID.test(value)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: `Invalid ${paramName} format`
        }
      });
    }
    next();
  },
  hospitalId: (paramName) => (req, res, next) => {
    const value = req.params[paramName];
    if (!value || !VALIDATION_PATTERNS.HOSPITAL_ID.test(value)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: `Invalid ${paramName} format. Expected positive integer`
        }
      });
    }
    next();
  },
  physicianId: (paramName) => (req, res, next) => {
    const value = req.params[paramName];
    if (!value || !VALIDATION_PATTERNS.PHYSICIAN_ID.test(value)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: `Invalid ${paramName} format. Expected positive integer`
        }
      });
    }
    next();
  },
  userId: (paramName) => (req, res, next) => {
    const value = req.params[paramName];
    if (!value || !VALIDATION_PATTERNS.USER_ID.test(value)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: `Invalid ${paramName} format. Expected positive integer`
        }
      });
    }
    next();
  },
  surveyFormId: (paramName) => (req, res, next) => {
    const value = req.params[paramName];
    if (!value || !VALIDATION_PATTERNS.SURVEY_FORM_ID.test(value)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: `Invalid ${paramName} format. Expected positive integer`
        }
      });
    }
    next();
  }
};

module.exports = {
  validateAuth,
  validateUser,
  validatePhysician,
  validateHospital,
  validateSurveyForm,
  validateSurveyFormCompleteness,
  validateParams,
  validateFields,
  validateField,
  validatePercentage,
  validateNonNegativeInteger,
  validatePositiveNumber,
  VALIDATION_PATTERNS,
  FIELD_RULES
};