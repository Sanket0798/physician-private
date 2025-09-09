const express = require('express');
const router = express.Router();

// Import middleware
const { authenticateToken } = require('../middleware/auth');
const { 
  requireAreaBusinessManager, 
  requireZonalBusinessManager, 
  requireMedicalAdvisor,
  requireSurveyFormAccess 
} = require('../middleware/authorization');

// Import controller
const {
  submitToZBM,
  zbmReviewForm,
  medicalAdvisorReviewForm,
  getZBMPendingForms,
  getMAPendingForms
} = require('../controllers/surveyWorkflowController');

/**
 * @route   POST /survey-workflow/submit-to-zbm/:formId
 * @desc    Submit survey form to ZBM for review (ABM only)
 * @access  Private - Area Business Manager only
 */
router.post('/submit-to-zbm/:formId',
  authenticateToken,
  requireAreaBusinessManager,
  requireSurveyFormAccess('update'),
  submitToZBM
);

/**
 * @route   POST /survey-workflow/zbm-review/:formId
 * @desc    ZBM review and approve/reject form
 * @access  Private - Zonal Business Manager only
 */
router.post('/zbm-review/:formId',
  authenticateToken,
  requireZonalBusinessManager,
  requireSurveyFormAccess('update'),
  zbmReviewForm
);

/**
 * @route   POST /survey-workflow/ma-review/:formId
 * @desc    Medical Advisor final review and approve/reject form
 * @access  Private - Medical Advisor only
 */
router.post('/ma-review/:formId',
  authenticateToken,
  requireMedicalAdvisor,
  requireSurveyFormAccess('update'),
  medicalAdvisorReviewForm
);

/**
 * @route   GET /survey-workflow/zbm-pending
 * @desc    Get forms pending ZBM review
 * @access  Private - Zonal Business Manager only
 */
router.get('/zbm-pending',
  authenticateToken,
  requireZonalBusinessManager,
  getZBMPendingForms
);

/**
 * @route   GET /survey-workflow/ma-pending
 * @desc    Get forms pending Medical Advisor review
 * @access  Private - Medical Advisor only
 */
router.get('/ma-pending',
  authenticateToken,
  requireMedicalAdvisor,
  getMAPendingForms
);

module.exports = router;