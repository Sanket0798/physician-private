const prisma = require('../config/database');
const { HTTP_STATUS, ERROR_CODES, ROLES } = require('../config/constants');

/**
 * Get all physicians
 * SuperAdmin can view all physicians
 * SalesPerson can only view physicians they created
 * Supports filtering by status query parameter
 */
const getAllPhysicians = async (req, res) => {
  try {
    const { status } = req.query;
    const userId = req.user.user_id;
    const userRole = req.user.role;
    
    // Build filter conditions
    const whereConditions = {};
    
    // Filter by creator for SalesPerson role
    if (userRole === ROLES.SALES_PERSON) {
      whereConditions.created_by = userId;
    }
    
    // Filter by status if provided
    if (status) {
      if (status.toLowerCase() === 'pending') {
        whereConditions.isActive = false;
      } else if (status.toLowerCase() === 'active') {
        whereConditions.isActive = true;
      }
    }

    const physicians = await prisma.physician.findMany({
      where: whereConditions,
      include: {
        creator: {
          select: {
            user_id: true,
            name: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: physicians,
      count: physicians.length
    });
  } catch (error) {
    console.error('Error fetching physicians:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to fetch physicians'
      }
    });
  }
};

/**
 * Create a new physician
 * SuperAdmin creates with immediate approval (isActive=true, is_custom=false)
 * SalesPerson creates with pending approval (isActive=false, is_custom=true)
 */
const createPhysician = async (req, res) => {
  try {
    const { name, specialty, email, phone } = req.body;
    const userId = req.user.user_id;
    const userRole = req.user.role;

    // Validation
    if (!name || !specialty) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Name and specialty are required fields'
        }
      });
    }

    // Email validation if provided
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid email format'
        }
      });
    }

    // Check if physician with same email already exists (if email provided)
    if (email) {
      const existingPhysician = await prisma.physician.findFirst({
        where: { email: email }
      });

      if (existingPhysician) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          error: {
            code: ERROR_CODES.EMAIL_EXISTS,
            message: 'Physician with this email already exists'
          }
        });
      }
    }

    // Set approval status based on user role
    const isActive = userRole === ROLES.SUPER_ADMIN;
    const isCustom = userRole === ROLES.SALES_PERSON;

    const physicianData = {
      name: name.trim(),
      specialty: specialty.trim(),
      email: email ? email.trim().toLowerCase() : null,
      phone: phone ? phone.trim() : null,
      created_by: userId,
      is_custom: isCustom,
      isActive: isActive
    };

    const physician = await prisma.physician.create({
      data: physicianData,
      include: {
        creator: {
          select: {
            user_id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    });

    const statusMessage = isActive 
      ? 'Physician created and approved successfully'
      : 'Physician created successfully. Pending SuperAdmin approval.';

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: statusMessage,
      data: physician
    });
  } catch (error) {
    console.error('Error creating physician:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to create physician'
      }
    });
  }
};

/**
 * Approve a physician (SuperAdmin only)
 * Updates isActive to true for pending physicians
 */
const approvePhysician = async (req, res) => {
  try {
    const { physicianId } = req.params;

    // Validate ID format (should be a positive integer)
    const physicianIdInt = parseInt(physicianId);
    if (isNaN(physicianIdInt) || physicianIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid physician ID format. Expected positive integer'
        }
      });
    }

    // Find the physician
    const physician = await prisma.physician.findUnique({
      where: { physician_id: physicianIdInt },
      include: {
        creator: {
          select: {
            user_id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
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

    // Check if physician is already approved
    if (physician.isActive) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Physician is already approved'
        }
      });
    }

    // Approve the physician
    const approvedPhysician = await prisma.physician.update({
      where: { physician_id: physicianIdInt },
      data: { isActive: true },
      include: {
        creator: {
          select: {
            user_id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Physician approved successfully',
      data: approvedPhysician
    });
  } catch (error) {
    console.error('Error approving physician:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to approve physician'
      }
    });
  }
};

/**
 * Get all active physicians for form creation
 * Returns all active physicians regardless of creator
 */
const getAllActivePhysicians = async (req, res) => {
  try {
    const physicians = await prisma.physician.findMany({
      where: {
        isActive: true
      },
      include: {
        creator: {
          select: {
            user_id: true,
            name: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: physicians,
      count: physicians.length
    });
  } catch (error) {
    console.error('Error fetching active physicians:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to fetch active physicians'
      }
    });
  }
};

/**
 * Bulk import physicians from JSON array (SuperAdmin only)
 * Accepts an array of physician objects and creates them in the database
 */
const bulkImportPhysicians = async (req, res) => {
  try {
    const { physicians } = req.body;
    const userId = req.user.user_id;
    const userRole = req.user.role;

    // Validate that user is SuperAdmin
    if (userRole !== ROLES.SUPER_ADMIN) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_PERMISSIONS,
          message: 'Only SuperAdmin can perform bulk import'
        }
      });
    }

    // Validate input
    if (!physicians || !Array.isArray(physicians) || physicians.length === 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'physicians array is required and must contain at least one physician'
        }
      });
    }

    const results = {
      successful: [],
      failed: [],
      duplicates: []
    };

    // Process each physician
    for (let i = 0; i < physicians.length; i++) {
      const physicianData = physicians[i];
      
      try {
        // Extract physician name from the object
        const name = physicianData.physician || physicianData.name;
        
        if (!name || typeof name !== 'string' || name.trim().length === 0) {
          results.failed.push({
            index: i,
            data: physicianData,
            error: 'Physician name is required'
          });
          continue;
        }

        // Check for duplicates by name (case-insensitive comparison)
        const existingPhysician = await prisma.physician.findFirst({
          where: { 
            name: name.trim()
          }
        });

        if (existingPhysician) {
          results.duplicates.push({
            index: i,
            data: physicianData,
            existing_id: existingPhysician.physician_id,
            message: 'Physician with this name already exists'
          });
          continue;
        }

        // Create physician
        const newPhysician = await prisma.physician.create({
          data: {
            name: name.trim(),
            specialty: physicianData.specialty || 'General Medicine',
            email: physicianData.email || null,
            phone: physicianData.phone || null,
            created_by: userId,
            is_custom: false, // SuperAdmin imports are not custom
            isActive: true    // SuperAdmin imports are auto-approved
          }
        });

        results.successful.push({
          index: i,
          physician_id: newPhysician.physician_id,
          name: newPhysician.name
        });

      } catch (error) {
        results.failed.push({
          index: i,
          data: physicianData,
          error: error.message
        });
      }
    }

    // Prepare response
    const totalProcessed = results.successful.length + results.failed.length + results.duplicates.length;
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: `Bulk import completed. ${results.successful.length} physicians imported successfully.`,
      summary: {
        total_processed: totalProcessed,
        successful: results.successful.length,
        failed: results.failed.length,
        duplicates: results.duplicates.length
      },
      results: results
    });

  } catch (error) {
    console.error('Error in bulk import physicians:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to perform bulk import'
      }
    });
  }
};

/**
 * Update a physician (SuperAdmin only)
 * Updates physician information for pending physicians
 */
const updatePhysician = async (req, res) => {
  try {
    const { physicianId } = req.params;
    const { name, specialty, email, phone } = req.body;

    // Validate ID format
    const physicianIdInt = parseInt(physicianId);
    if (isNaN(physicianIdInt) || physicianIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid physician ID format. Expected positive integer'
        }
      });
    }

    // Validation - required fields
    if (!name || !specialty) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Name and specialty are required fields'
        }
      });
    }

    // Email validation if provided
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid email format'
        }
      });
    }

    // Find the physician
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

    // Check if email is being changed and if it conflicts with another physician
    if (email && email !== physician.email) {
      const existingPhysician = await prisma.physician.findFirst({
        where: { 
          email: email,
          physician_id: { not: physicianIdInt }
        }
      });

      if (existingPhysician) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          error: {
            code: ERROR_CODES.EMAIL_EXISTS,
            message: 'Physician with this email already exists'
          }
        });
      }
    }

    // Update the physician
    const updatedPhysician = await prisma.physician.update({
      where: { physician_id: physicianIdInt },
      data: {
        name: name.trim(),
        specialty: specialty.trim(),
        email: email ? email.trim().toLowerCase() : null,
        phone: phone ? phone.trim() : null,
      },
      include: {
        creator: {
          select: {
            user_id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Physician updated successfully',
      data: updatedPhysician
    });
  } catch (error) {
    console.error('Error updating physician:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to update physician'
      }
    });
  }
};

module.exports = {
  getAllPhysicians,
  getAllActivePhysicians,
  createPhysician,
  updatePhysician,
  approvePhysician,
  bulkImportPhysicians
};