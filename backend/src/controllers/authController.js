const prisma = require('../config/database');
const { generateToken } = require('../utils/jwtUtils');
const { comparePassword, hashPassword } = require('../utils/passwordUtils');
const { HTTP_STATUS, ERROR_CODES, ROLES } = require('../config/constants');
const emailService = require('../utils/emailService');

/**
 * Check if email exists in the system
 * GET /auth/checkEmail?email=user@example.com
 */
const checkEmail = async (req, res) => {
  try {
    const { email } = req.query;

    const user = await prisma.user.findUnique({
      where: { email },
      select: { user_id: true, email: true, isActive: true }
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        exists: !!user,
        isActive: user ? user.isActive : false
      }
    });

  } catch (error) {
    console.error('Error checking email:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error checking email existence'
      }
    });
  }
};

/**
 * User login with email and password
 * POST /auth/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        user_id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        password: true
      }
    });

    if (!user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.INVALID_CREDENTIALS,
          message: 'Invalid email or password'
        }
      });
    }

    // Check if user account is active
    if (!user.isActive) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.INVALID_CREDENTIALS,
          message: 'Account is not active. Please wait for approval.'
        }
      });
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.INVALID_CREDENTIALS,
          message: 'Invalid email or password'
        }
      });
    }

    // Generate JWT token
    const token = generateToken({
      user_id: user.user_id,
      email: user.email,
      role: user.role
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        token,
        user: {
          user_id: user.user_id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      }
    });

  } catch (error) {
    console.error('Error during login:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error during authentication'
      }
    });
  }
};/*
*
 * User registration with approval workflow
 * POST /auth/register
 */
const register = async (req, res) => {
  try {
    const { email, firstName, lastName, password } = req.body;
    // Role will be assigned by SuperAdmin during approval process

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        error: {
          code: ERROR_CODES.EMAIL_EXISTS,
          message: 'User with this email already exists'
        }
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user with pending status (isActive: false)
    // Role will be assigned by SuperAdmin during approval process
    const newUser = await prisma.user.create({
      data: {
        email,
        name: `${firstName} ${lastName}`,
        password: hashedPassword,
        role: null, // Role will be assigned by SuperAdmin
        isActive: false // Requires SuperAdmin approval
      },
      select: {
        user_id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        created_at: true
      }
    });

    // Send welcome email to user
    try {
      await emailService.sendWelcomeEmail(newUser);
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError);
      // Don't fail registration if email fails
    }

    // Send notification to admin (use real notification email)
    try {
      const adminNotificationEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
      
      if (adminNotificationEmail) {
        await emailService.sendAdminNewUserNotification(newUser, adminNotificationEmail);
        console.log(`✅ Admin notification sent to: ${adminNotificationEmail}`);
      } else {
        // Fallback to database admin if notification email not configured
        const admin = await prisma.user.findFirst({
          where: { role: ROLES.SUPER_ADMIN, isActive: true },
          select: { email: true }
        });
        
        if (admin) {
          await emailService.sendAdminNewUserNotification(newUser, admin.email);
          console.log(`✅ Admin notification sent to database admin: ${admin.email}`);
        }
      }
    } catch (emailError) {
      console.error('Failed to send admin notification:', emailError);
      // Don't fail registration if email fails
    }

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      data: {
        user: newUser,
        message: 'Registration successful. Please wait for admin approval.'
      }
    });

  } catch (error) {
    console.error('Error during registration:', error);

    // Handle Prisma unique constraint errors
    if (error.code === 'P2002') {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        error: {
          code: ERROR_CODES.EMAIL_EXISTS,
          message: 'User with this email already exists'
        }
      });
    }

    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error during registration'
      }
    });
  }
};

/**
 * Send password reset email
 * POST /auth/forgot-password
 */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        user_id: true,
        email: true,
        name: true,
        isActive: true
      }
    });

    // Always return success to prevent email enumeration
    if (!user || !user.isActive) {
      return res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been sent.'
      });
    }

    // Generate reset token
    const resetToken = emailService.generateResetToken();
    const resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Save reset token to database
    await prisma.user.update({
      where: { user_id: user.user_id },
      data: {
        reset_token: resetToken,
        reset_token_expires: resetTokenExpires
      }
    });

    // Send password reset email
    try {
      await emailService.sendPasswordResetEmail(user, resetToken);
    } catch (emailError) {
      console.error('Failed to send password reset email:', emailError);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: {
          code: ERROR_CODES.EMAIL_SEND_FAILED,
          message: 'Failed to send password reset email'
        }
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.'
    });

  } catch (error) {
    console.error('Error in forgot password:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error processing password reset request'
      }
    });
  }
};

/**
 * Reset password with token
 * POST /auth/reset-password
 */
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.MISSING_FIELDS,
          message: 'Token and password are required'
        }
      });
    }

    // Find user with valid reset token
    const user = await prisma.user.findFirst({
      where: {
        reset_token: token,
        reset_token_expires: {
          gt: new Date()
        }
      },
      select: {
        user_id: true,
        email: true,
        name: true
      }
    });

    if (!user) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.INVALID_TOKEN,
          message: 'Invalid or expired reset token'
        }
      });
    }

    // Hash new password
    const hashedPassword = await hashPassword(password);

    // Update password and clear reset token
    await prisma.user.update({
      where: { user_id: user.user_id },
      data: {
        password: hashedPassword,
        reset_token: null,
        reset_token_expires: null
      }
    });

    // Send confirmation email
    try {
      await emailService.sendPasswordResetConfirmation(user);
    } catch (emailError) {
      console.error('Failed to send password reset confirmation:', emailError);
      // Don't fail the password reset if email fails
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Password has been reset successfully'
    });

  } catch (error) {
    console.error('Error in reset password:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error resetting password'
      }
    });
  }
};

module.exports = {
  checkEmail,
  login,
  register,
  forgotPassword,
  resetPassword
};