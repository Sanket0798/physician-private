const express = require('express');
const router = express.Router();

// Import middleware
const { authenticateToken } = require('../middleware/auth');
const { requirePermission } = require('../middleware/authorization');
const { validateUser } = require('../middleware/validation');

// Import controller
const {
  getAllUsers,
  createUser,
  approveUser,
  approveUserWithRole,
  resetPassword,
  getZonalBusinessManagers,
  assignZBMToABM,
  getABMZBMAssignments
} = require('../controllers/userController');

/**
 * @route   GET /users/all
 * @desc    Get all users (SuperAdmin only)
 * @access  Private - SuperAdmin only
 */
router.get('/all', 
  authenticateToken,
  requirePermission('users.getAll'),
  getAllUsers
);

/**
 * @route   POST /users/create
 * @desc    Create new user (SuperAdmin only)
 * @access  Private - SuperAdmin only
 */
router.post('/create',
  authenticateToken,
  requirePermission('users.create'),
  validateUser.create,
  createUser
);

/**
 * @route   POST /users/approve
 * @desc    Approve pending user registration (SuperAdmin only)
 * @access  Private - SuperAdmin only
 */
router.post('/approve',
  authenticateToken,
  requirePermission('users.approve'),
  validateUser.approve,
  approveUser
);

/**
 * @route   POST /users/approve-with-role
 * @desc    Approve pending user registration with role assignment (SuperAdmin only)
 * @access  Private - SuperAdmin only
 */
router.post('/approve-with-role',
  authenticateToken,
  requirePermission('users.approve'),
  approveUserWithRole
);

/**
 * @route   POST /users/resetPassword
 * @desc    Reset user password 
 * @access  Private - SuperAdmin, SalesPerson
 */
router.post('/resetPassword',
  authenticateToken,
  requirePermission('users.resetPassword'),
  validateUser.resetPassword,
  resetPassword
);

/**
 * @route   GET /users/zbm-list
 * @desc    Get all Zonal Business Managers for assignment dropdown
 * @access  Private - SuperAdmin only
 */
router.get('/zbm-list',
  authenticateToken,
  requirePermission('users.assignZBM'),
  getZonalBusinessManagers
);

/**
 * @route   POST /users/assign-zbm
 * @desc    Assign ZBM to Area Business Manager
 * @access  Private - SuperAdmin only
 */
router.post('/assign-zbm',
  authenticateToken,
  requirePermission('users.assignZBM'),
  assignZBMToABM
);

/**
 * @route   GET /users/abm-zbm-assignments
 * @desc    Get ABM users with their assigned ZBM
 * @access  Private - SuperAdmin only
 */
router.get('/abm-zbm-assignments',
  authenticateToken,
  requirePermission('users.assignZBM'),
  getABMZBMAssignments
);

module.exports = router;