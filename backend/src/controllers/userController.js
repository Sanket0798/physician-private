const prisma = require('../config/database');
const { hashPassword } = require('../utils/passwordUtils');
const { HTTP_STATUS, ERROR_CODES, ROLES } = require('../config/constants');
const emailService = require('../utils/emailService');

/**
 * Get all users (SuperAdmin only)
 * GET /users/all
 * Supports filtering by status query parameter
 */
const getAllUsers = async (req, res) => {
  try {
    const { status } = req.query;
    
    // Build filter conditions
    const whereConditions = {};
    
    // Filter by status if provided
    if (status) {
      if (status.toLowerCase() === 'pending') {
        whereConditions.isActive = false;
      } else if (status.toLowerCase() === 'active') {
        whereConditions.isActive = true;
      }
    }

    const users = await prisma.user.findMany({
      where: whereConditions,
      select: {
        user_id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        isActive: true,
        created_at: true,
        updated_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: users,
      count: users.length
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error fetching users'
      }
    });
  }
};

/**
 * Create new user (SuperAdmin only)
 * POST /users/create
 */
const createUser = async (req, res) => {
  try {
    const { email, name, phone, role, password } = req.body;

    // Validate required fields
    if (!email || !name || !role || !password) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Email, name, role, and password are required'
        }
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid email format'
        }
      });
    }

    // Validate role
    const validRoles = Object.values(ROLES);
    if (!validRoles.includes(role)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: `Invalid role. Must be one of: ${validRoles.join(', ')}`
        }
      });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Password must be at least 6 characters long'
        }
      });
    }

    // Validate phone format if provided
    if (phone) {
      const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
      if (!phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''))) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'Invalid phone number format'
          }
        });
      }
    }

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

    // Create user with active status (SuperAdmin created users are immediately active)
    const newUser = await prisma.user.create({
      data: {
        email,
        name,
        phone: phone || null,
        role,
        password: hashedPassword,
        isActive: true // SuperAdmin created users are immediately active
      },
      select: {
        user_id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        isActive: true,
        created_at: true
      }
    });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      data: {
        user: newUser,
        message: 'User created successfully'
      }
    });

  } catch (error) {
    console.error('Error creating user:', error);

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
        message: 'Error creating user'
      }
    });
  }
};/**

 * Approve pending user registration (SuperAdmin only)
 * POST /users/approve
 */
const approveUser = async (req, res) => {
  try {
    const { user_id } = req.body;

    // Validate required fields
    if (!user_id) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'User ID is required'
        }
      });
    }

    // Validate ID format (should be a positive integer)
    const userIdInt = parseInt(user_id);
    if (isNaN(userIdInt) || userIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid user ID format. Expected positive integer'
        }
      });
    }

    // Find the user
    const user = await prisma.user.findUnique({
      where: { user_id: userIdInt },
      select: {
        user_id: true,
        email: true,
        name: true,
        role: true,
        isActive: true
      }
    });

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.USER_NOT_FOUND,
          message: 'User not found'
        }
      });
    }

    // Check if user is already active
    if (user.isActive) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'User is already approved and active'
        }
      });
    }

    // Approve the user by setting isActive to true
    const approvedUser = await prisma.user.update({
      where: { user_id: userIdInt },
      data: {
        isActive: true,
        updated_at: new Date()
      },
      select: {
        user_id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        updated_at: true
      }
    });

    // Send approval email to user
    try {
      await emailService.sendUserApprovalEmail(approvedUser);
    } catch (emailError) {
      console.error('Failed to send approval email:', emailError);
      // Don't fail the approval if email fails
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        user: approvedUser,
        message: 'User approved successfully'
      }
    });

  } catch (error) {
    console.error('Error approving user:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error approving user'
      }
    });
  }
};

/**
 * Approve pending user registration with role assignment (SuperAdmin only)
 * POST /users/approve-with-role
 */
const approveUserWithRole = async (req, res) => {
  try {
    const { user_id, role } = req.body;

    // Validate required fields
    if (!user_id || !role) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'User ID and role are required'
        }
      });
    }

    // Validate ID format (should be a positive integer)
    const userIdInt = parseInt(user_id);
    if (isNaN(userIdInt) || userIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid user ID format. Expected positive integer'
        }
      });
    }

    // Validate role - only allow assignable roles
    const assignableRoles = [ROLES.ZONAL_BUSINESS_MANAGER, ROLES.AREA_BUSINESS_MANAGER];
    if (!assignableRoles.includes(role)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: `Invalid role. Allowed roles: ${assignableRoles.join(', ')}`
        }
      });
    }

    // Find the user
    const user = await prisma.user.findUnique({
      where: { user_id: userIdInt },
      select: {
        user_id: true,
        email: true,
        name: true,
        role: true,
        isActive: true
      }
    });

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.USER_NOT_FOUND,
          message: 'User not found'
        }
      });
    }

    // Check if user is already active
    if (user.isActive) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'User is already approved and active'
        }
      });
    }

    // Approve the user and assign role
    const approvedUser = await prisma.user.update({
      where: { user_id: userIdInt },
      data: {
        role: role,
        isActive: true,
        updated_at: new Date()
      },
      select: {
        user_id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        updated_at: true
      }
    });

    // Send approval email to user
    try {
      await emailService.sendUserApprovalEmail(approvedUser);
    } catch (emailError) {
      console.error('Failed to send approval email:', emailError);
      // Don't fail the approval if email fails
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        user: approvedUser,
        message: `User approved successfully and assigned role: ${role}`
      }
    });

  } catch (error) {
    console.error('Error approving user with role:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error approving user with role'
      }
    });
  }
};

/**
 * Reset user password (SuperAdmin only)
 * POST /users/resetPassword
 */
const resetPassword = async (req, res) => {
  try {
    const { user_id, newPassword } = req.body;

    // Validate required fields
    if (!user_id || !newPassword) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'User ID and new password are required'
        }
      });
    }

    // Validate ID format (should be a positive integer)
    const userIdInt = parseInt(user_id);
    if (isNaN(userIdInt) || userIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid user ID format. Expected positive integer'
        }
      });
    }

    // Validate password strength
    if (newPassword.length < 6) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Password must be at least 6 characters long'
        }
      });
    }

    // Find the user
    const user = await prisma.user.findUnique({
      where: { user_id: userIdInt },
      select: {
        user_id: true,
        email: true,
        name: true,
        role: true
      }
    });

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.USER_NOT_FOUND,
          message: 'User not found'
        }
      });
    }

    // Hash the new password
    const hashedPassword = await hashPassword(newPassword);

    // Update user password
    const updatedUser = await prisma.user.update({
      where: { user_id: userIdInt },
      data: {
        password: hashedPassword,
        updated_at: new Date()
      },
      select: {
        user_id: true,
        email: true,
        name: true,
        role: true,
        updated_at: true
      }
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        user: updatedUser,
        message: 'Password reset successfully'
      }
    });

  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error resetting password'
      }
    });
  }
};

/**
 * Get all Zonal Business Managers for assignment dropdown
 * GET /users/zbm-list
 */
const getZonalBusinessManagers = async (req, res) => {
  try {
    const zbmUsers = await prisma.user.findMany({
      where: {
        role: ROLES.ZONAL_BUSINESS_MANAGER,
        isActive: true
      },
      select: {
        user_id: true,
        name: true,
        email: true,
        phone: true,
        created_at: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: zbmUsers,
      count: zbmUsers.length
    });

  } catch (error) {
    console.error('Error fetching ZBM users:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error fetching Zonal Business Managers'
      }
    });
  }
};

/**
 * Assign ZBM to Area Business Manager (SuperAdmin only)
 * POST /users/assign-zbm
 */
const assignZBMToABM = async (req, res) => {
  try {
    const { abm_user_id, zbm_user_id } = req.body;

    // Validate required fields
    if (!abm_user_id || !zbm_user_id) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'ABM User ID and ZBM User ID are required'
        }
      });
    }

    // Validate ID formats
    const abmIdInt = parseInt(abm_user_id);
    const zbmIdInt = parseInt(zbm_user_id);
    
    if (isNaN(abmIdInt) || abmIdInt <= 0 || isNaN(zbmIdInt) || zbmIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid user ID format. Expected positive integers'
        }
      });
    }

    // Verify ABM user exists and has correct role
    const abmUser = await prisma.user.findUnique({
      where: { user_id: abmIdInt },
      select: {
        user_id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        assigned_zbm_id: true
      }
    });

    if (!abmUser) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.USER_NOT_FOUND,
          message: 'Area Business Manager not found'
        }
      });
    }

    if (abmUser.role !== ROLES.AREA_BUSINESS_MANAGER) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'User must be an Area Business Manager to assign ZBM'
        }
      });
    }

    // Verify ZBM user exists and has correct role
    const zbmUser = await prisma.user.findUnique({
      where: { user_id: zbmIdInt },
      select: {
        user_id: true,
        name: true,
        email: true,
        role: true,
        isActive: true
      }
    });

    if (!zbmUser) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.USER_NOT_FOUND,
          message: 'Zonal Business Manager not found'
        }
      });
    }

    if (zbmUser.role !== ROLES.ZONAL_BUSINESS_MANAGER) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'User must be a Zonal Business Manager'
        }
      });
    }

    if (!zbmUser.isActive) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Zonal Business Manager must be active'
        }
      });
    }

    // Update ABM user with assigned ZBM
    const updatedABM = await prisma.user.update({
      where: { user_id: abmIdInt },
      data: {
        assigned_zbm_id: zbmIdInt,
        updated_at: new Date()
      },
      select: {
        user_id: true,
        name: true,
        email: true,
        role: true,
        assigned_zbm_id: true,
        assigned_zbm: {
          select: {
            user_id: true,
            name: true,
            email: true
          }
        },
        updated_at: true
      }
    });

    // Send notification emails
    try {
      await emailService.sendZBMAssignmentNotification(updatedABM, zbmUser);
    } catch (emailError) {
      console.error('Failed to send assignment notification email:', emailError);
      // Don't fail the assignment if email fails
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        abm_user: updatedABM,
        zbm_user: zbmUser,
        message: `Successfully assigned ${zbmUser.name} as ZBM to ${updatedABM.name}`
      }
    });

  } catch (error) {
    console.error('Error assigning ZBM to ABM:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error assigning Zonal Business Manager'
      }
    });
  }
};

/**
 * Get ABM users with their assigned ZBM (SuperAdmin only)
 * GET /users/abm-zbm-assignments
 */
const getABMZBMAssignments = async (req, res) => {
  try {
    const abmUsers = await prisma.user.findMany({
      where: {
        role: ROLES.AREA_BUSINESS_MANAGER,
        isActive: true
      },
      select: {
        user_id: true,
        name: true,
        email: true,
        phone: true,
        assigned_zbm_id: true,
        assigned_zbm: {
          select: {
            user_id: true,
            name: true,
            email: true
          }
        },
        created_at: true,
        updated_at: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: abmUsers,
      count: abmUsers.length
    });

  } catch (error) {
    console.error('Error fetching ABM-ZBM assignments:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Error fetching ABM-ZBM assignments'
      }
    });
  }
};

module.exports = {
  getAllUsers,
  createUser,
  approveUser,
  approveUserWithRole,
  resetPassword,
  getZonalBusinessManagers,
  assignZBMToABM,
  getABMZBMAssignments
};