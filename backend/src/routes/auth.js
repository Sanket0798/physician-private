const express = require('express');
const { checkEmail, login, register, forgotPassword, resetPassword } = require('../controllers/authController');
const { validateAuth } = require('../middleware/validation');

const router = express.Router();

/**
 * @route GET /auth/checkEmail
 * @desc Check if email exists in the system
 * @access Public
 * @param {string} email - Email to check (query parameter)
 */
router.get('/checkEmail', validateAuth.checkEmail, checkEmail);

/**
 * @route POST /auth/login
 * @desc User login with email and password
 * @access Public
 * @body {string} email - User email
 * @body {string} password - User password
 */
router.post('/login', validateAuth.login, login);

/**
 * @route POST /auth/register
 * @desc User registration with approval workflow
 * @access Public
 * @body {string} email - User email
 * @body {string} firstName - User first name
 * @body {string} lastName - User last name
 * @body {string} password - User password
 */
router.post('/register', validateAuth.register, register);

/**
 * @route POST /auth/forgot-password
 * @desc Send password reset email
 * @access Public
 * @body {string} email - User email
 */
router.post('/forgot-password', validateAuth.forgotPassword, forgotPassword);

/**
 * @route POST /auth/reset-password
 * @desc Reset password with token
 * @access Public
 * @body {string} token - Reset token
 * @body {string} password - New password
 */
router.post('/reset-password', validateAuth.resetPassword, resetPassword);

module.exports = router;