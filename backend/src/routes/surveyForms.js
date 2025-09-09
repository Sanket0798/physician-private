const express = require('express');
const router = express.Router();
const surveyFormController = require('../controllers/surveyFormController');
const { authenticateToken } = require('../middleware/auth');
const { requirePermission } = require('../middleware/authorization');
const { validateSurveyForm, validateSurveyFormCompleteness, validateParams } = require('../middleware/validation');

// Apply authentication middleware to all routes
router.use(authenticateToken);

/**
 * @route   POST /api/surveyForms/create
 * @desc    Create a new survey form
 * @access  SalesPerson only
 */
router.post('/create',
  requirePermission('surveyForms.create'),
  validateSurveyForm.create,
  validateSurveyFormCompleteness,
  surveyFormController.createSurveyForm
);

/**
 * @route   GET /api/surveyForms/all
 * @desc    Get all survey forms (filtered by role)
 * @access  SuperAdmin (all forms), SalesPerson (own forms only)
 */
router.get('/all',
  requirePermission('surveyForms.getAll'),
  surveyFormController.getAllSurveyForms
);

/**
 * @route   GET /api/surveyForms/:id
 * @desc    Get a specific survey form by ID
 * @access  SuperAdmin (any form), SalesPerson (own forms only)
 */
router.get('/:id',
  requirePermission('surveyForms.getById'),
  validateParams.surveyFormId('id'),
  surveyFormController.getSurveyFormById
);

/**
 * @route   PUT /api/surveyForms/:id
 * @desc    Update a survey form (draft only)
 * @access  SalesPerson (own forms only)
 */
router.put('/:id',
  requirePermission('surveyForms.update'),
  validateSurveyForm.update,
  validateSurveyFormCompleteness,
  surveyFormController.updateSurveyForm
);

/**
 * @route   DELETE /api/surveyForms/:id
 * @desc    Delete a specific survey form by ID
 * @access  SalesPerson (own forms only)
 */
router.delete('/:id',
  requirePermission('surveyForms.delete'),
  validateParams.surveyFormId('id'),
  surveyFormController.deleteSurveyFormById
);

/**
 * @route   DELETE /api/surveyForms/form/:formId
 * @desc    Delete all survey forms with a specific form_id
 * @access  SalesPerson (own forms only)
 */
router.delete('/form/:formId',
  requirePermission('surveyForms.delete'),
  surveyFormController.deleteSurveyFormsByFormId
);

module.exports = router;