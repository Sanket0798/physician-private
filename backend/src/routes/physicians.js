const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { authenticateToken } = require('../middleware/auth');
const { requirePermission } = require('../middleware/authorization');
const { validatePhysician, validateParams } = require('../middleware/validation');
const {
  getAllPhysicians,
  getAllActivePhysicians,
  createPhysician,
  updatePhysician,
  approvePhysician,
  bulkImportPhysicians
} = require('../controllers/physicianController');



/**
 * @route GET /api/physicians/all
 * @desc Get physicians (SuperAdmin: all, SalesPerson: only created by them)
 * @access SuperAdmin, SalesPerson
 */
router.get('/all', 
  authenticateToken,
  requirePermission('physicians.getAll'),
  getAllPhysicians
);

/**
 * @route GET /api/physicians/active
 * @desc Get all active physicians for form creation
 * @access SuperAdmin, SalesPerson
 */
router.get('/active', 
  authenticateToken,
  requirePermission('physicians.getAll'),
  getAllActivePhysicians
);

/**
 * @route POST /api/physicians/create
 * @desc Create a new physician
 * @access SuperAdmin, SalesPerson
 * @body {string} name - Physician name (required)
 * @body {string} specialty - Physician specialty (required)
 * @body {string} email - Physician email (optional)
 * @body {string} phone - Physician phone (optional)
 */
router.post('/create',
  authenticateToken,
  requirePermission('physicians.create'),
  validatePhysician.create,
  createPhysician
);

/**
 * @route PUT /api/physicians/:physicianId/update
 * @desc Update a physician (SuperAdmin only)
 * @access SuperAdmin
 * @param {string} physicianId - Physician ID to update
 */
router.put('/:physicianId/update',
  authenticateToken,
  requirePermission('physicians.approve'), // Using approve permission as it's SuperAdmin only
  validateParams.physicianId('physicianId'),
  validatePhysician.create, // Reuse create validation
  updatePhysician
);

/**
 * @route PUT /api/physicians/:physicianId/approve
 * @desc Approve a physician (SuperAdmin only)
 * @access SuperAdmin
 * @param {string} physicianId - Physician ID to approve
 */
router.put('/:physicianId/approve',
  authenticateToken,
  requirePermission('physicians.approve'),
  validateParams.physicianId('physicianId'),
  approvePhysician
);

/**
 * @route POST /api/physicians/bulk-import
 * @desc Bulk import physicians from JSON array (SuperAdmin only)
 * @access SuperAdmin
 * @body {array} physicians - Array of physician objects
 */
router.post('/bulk-import',
  authenticateToken,
  requirePermission('physicians.approve'), // Using approve permission as it's SuperAdmin only
  bulkImportPhysicians
);

module.exports = router;