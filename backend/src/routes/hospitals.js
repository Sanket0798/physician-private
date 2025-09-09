const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { authenticateToken } = require('../middleware/auth');
const { requirePermission } = require('../middleware/authorization');
const { validateHospital, validateParams } = require('../middleware/validation');
const {
  getAllHospitals,
  getAllActiveHospitals,
  createHospital,
  updateHospital,
  approveHospital,
  bulkImportHospitals
} = require('../controllers/hospitalController');

/**
 * @route GET /api/hospitals/public
 * @desc Get all hospitals data from static JSON file (Public access)
 * @access Public
 */
router.get('/public', (req, res) => {
  try {
    const dataPath = path.join(__dirname, '../../scripts/hospitals.data.json');
    const hospitalData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    
    res.status(200).json({
      success: true,
      message: 'Hospitals data retrieved successfully',
      count: hospitalData.length,
      data: hospitalData
    });
  } catch (error) {
    console.error('Error reading hospitals data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve hospitals data',
      error: error.message
    });
  }
});

/**
 * @route GET /api/hospitals/all
 * @desc Get hospitals (SuperAdmin: all, SalesPerson: only created by them)
 * @access SuperAdmin, SalesPerson
 */
router.get('/all', 
  authenticateToken,
  requirePermission('hospitals.getAll'),
  getAllHospitals
);

/**
 * @route GET /api/hospitals/active
 * @desc Get all active hospitals for form creation
 * @access SuperAdmin, SalesPerson
 */
router.get('/active', 
  authenticateToken,
  requirePermission('hospitals.getAll'),
  getAllActiveHospitals
);

/**
 * @route POST /api/hospitals/create
 * @desc Create a new hospital
 * @access SuperAdmin, SalesPerson
 * @body {string} name - Hospital name (required)
 * @body {string} address - Hospital address (optional)
 * @body {string} city - Hospital city (required)
 * @body {string} state - Hospital state (required)
 * @body {string} pincode - Hospital pincode (required, 6 digits)
 * @body {string} email - Hospital email (optional)
 * @body {string} phone - Hospital phone (optional)
 */
router.post('/create',
  authenticateToken,
  requirePermission('hospitals.create'),
  validateHospital.create,
  createHospital
);

/**
 * @route PUT /api/hospitals/:hospitalId/update
 * @desc Update a hospital (SuperAdmin only)
 * @access SuperAdmin
 * @param {string} hospitalId - Hospital ID to update
 */
router.put('/:hospitalId/update',
  authenticateToken,
  requirePermission('hospitals.approve'), // Using approve permission as it's SuperAdmin only
  validateParams.hospitalId('hospitalId'),
  validateHospital.create, // Reuse create validation
  updateHospital
);

/**
 * @route PUT /api/hospitals/:hospitalId/approve
 * @desc Approve a hospital (SuperAdmin only)
 * @access SuperAdmin
 * @param {string} hospitalId - Hospital ID to approve
 */
router.put('/:hospitalId/approve',
  authenticateToken,
  requirePermission('hospitals.approve'),
  validateParams.hospitalId('hospitalId'),
  approveHospital
);

/**
 * @route POST /api/hospitals/bulk-import
 * @desc Bulk import hospitals from JSON array (SuperAdmin only)
 * @access SuperAdmin
 * @body {array} hospitals - Array of hospital objects
 */
router.post('/bulk-import',
  authenticateToken,
  requirePermission('hospitals.approve'), // Using approve permission as it's SuperAdmin only
  bulkImportHospitals
);

module.exports = router;