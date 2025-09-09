const prisma = require('../config/database');
const { HTTP_STATUS, ERROR_CODES, ROLES } = require('../config/constants');

/**
 * Get all hospitals
 * SuperAdmin can view all hospitals
 * SalesPerson can only view hospitals they created
 * Supports filtering by status query parameter
 */
const getAllHospitals = async (req, res) => {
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

    const hospitals = await prisma.hospital.findMany({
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
      data: hospitals,
      count: hospitals.length
    });
  } catch (error) {
    console.error('Error fetching hospitals:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to fetch hospitals'
      }
    });
  }
};

/**
 * Create a new hospital
 * SuperAdmin creates with immediate approval (isActive=true, is_custom=false)
 * SalesPerson creates with pending approval (isActive=false, is_custom=true)
 */
const createHospital = async (req, res) => {
  try {
    const { name, address, city, state, pincode, email, phone } = req.body;
    const userId = req.user.user_id;
    const userRole = req.user.role;

    // Validation - required fields
    if (!name) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Name is required'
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

    // Phone validation if provided (basic format check)
    if (phone && !/^[\d\s\-\+\(\)]{10,15}$/.test(phone.replace(/\s/g, ''))) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid phone number format'
        }
      });
    }

    // Pincode validation if provided (should be numeric and 6 digits for Indian pincodes)
    if (pincode && !/^\d{6}$/.test(pincode)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Pincode must be a 6-digit number'
        }
      });
    }

    // Check if hospital with same email already exists (if email provided)
    if (email) {
      const existingHospital = await prisma.hospital.findFirst({
        where: { email: email }
      });

      if (existingHospital) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          error: {
            code: ERROR_CODES.EMAIL_EXISTS,
            message: 'Hospital with this email already exists'
          }
        });
      }
    }

    // Set approval status based on user role
    const isActive = userRole === ROLES.SUPER_ADMIN;
    const isCustom = userRole === ROLES.SALES_PERSON;

    const hospitalData = {
      name: name.trim(),
      address: address ? address.trim() : null,
      city: city ? city.trim() : null,
      state: state ? state.trim() : null,
      pincode: pincode ? pincode.trim() : null,
      email: email ? email.trim().toLowerCase() : null,
      phone: phone ? phone.trim() : null,
      created_by: userId,
      is_custom: isCustom,
      isActive: isActive
    };

    const hospital = await prisma.hospital.create({
      data: hospitalData,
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
      ? 'Hospital created and approved successfully'
      : 'Hospital created successfully. Pending SuperAdmin approval.';

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: statusMessage,
      data: hospital
    });
  } catch (error) {
    console.error('Error creating hospital:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to create hospital'
      }
    });
  }
};

/**
 * Approve a hospital (SuperAdmin only)
 * Updates isActive to true for pending hospitals
 */
const approveHospital = async (req, res) => {
  try {
    const { hospitalId } = req.params;

    // Validate ID format (should be a positive integer)
    const hospitalIdInt = parseInt(hospitalId);
    if (isNaN(hospitalIdInt) || hospitalIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid hospital ID format. Expected positive integer'
        }
      });
    }

    // Find the hospital
    const hospital = await prisma.hospital.findUnique({
      where: { hospital_id: hospitalIdInt },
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

    if (!hospital) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.USER_NOT_FOUND,
          message: 'Hospital not found'
        }
      });
    }

    // Check if hospital is already approved
    if (hospital.isActive) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Hospital is already approved'
        }
      });
    }

    // Approve the hospital
    const approvedHospital = await prisma.hospital.update({
      where: { hospital_id: hospitalIdInt },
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
      message: 'Hospital approved successfully',
      data: approvedHospital
    });
  } catch (error) {
    console.error('Error approving hospital:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to approve hospital'
      }
    });
  }
};

/**
 * Get all active hospitals for form creation
 * Returns all active hospitals regardless of creator
 */
const getAllActiveHospitals = async (req, res) => {
  try {
    const hospitals = await prisma.hospital.findMany({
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
      data: hospitals,
      count: hospitals.length
    });
  } catch (error) {
    console.error('Error fetching active hospitals:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to fetch active hospitals'
      }
    });
  }
};

/**
 * Bulk import hospitals from JSON array (SuperAdmin only)
 * Accepts an array of hospital objects and creates them in the database
 */
const bulkImportHospitals = async (req, res) => {
  try {
    const { hospitals } = req.body;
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
    if (!hospitals || !Array.isArray(hospitals) || hospitals.length === 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'hospitals array is required and must contain at least one hospital'
        }
      });
    }

    const results = {
      successful: [],
      failed: [],
      duplicates: []
    };

    // Process each hospital
    for (let i = 0; i < hospitals.length; i++) {
      const hospitalData = hospitals[i];
      
      try {
        // Extract hospital name from the object (handle typo in your data)
        const name = hospitalData.hoapital_name || hospitalData.hospital_name || hospitalData.name;
        
        if (!name || typeof name !== 'string' || name.trim().length === 0) {
          results.failed.push({
            index: i,
            data: hospitalData,
            error: 'Hospital name is required'
          });
          continue;
        }

        // Check for duplicates by name (case-insensitive comparison)
        const existingHospital = await prisma.hospital.findFirst({
          where: { 
            name: name.trim()
          }
        });

        if (existingHospital) {
          results.duplicates.push({
            index: i,
            data: hospitalData,
            existing_id: existingHospital.hospital_id,
            message: 'Hospital with this name already exists'
          });
          continue;
        }

        // Create hospital with default values for required fields
        const newHospital = await prisma.hospital.create({
          data: {
            name: name.trim(),
            address: hospitalData.address || null,
            city: hospitalData.city || 'Unknown',
            state: hospitalData.state || 'Unknown',
            pincode: hospitalData.pincode || '000000',
            email: hospitalData.email || null,
            phone: hospitalData.phone || null,
            created_by: userId,
            is_custom: false, // SuperAdmin imports are not custom
            isActive: true    // SuperAdmin imports are auto-approved
          }
        });

        results.successful.push({
          index: i,
          hospital_id: newHospital.hospital_id,
          name: newHospital.name
        });

      } catch (error) {
        results.failed.push({
          index: i,
          data: hospitalData,
          error: error.message
        });
      }
    }

    // Prepare response
    const totalProcessed = results.successful.length + results.failed.length + results.duplicates.length;
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: `Bulk import completed. ${results.successful.length} hospitals imported successfully.`,
      summary: {
        total_processed: totalProcessed,
        successful: results.successful.length,
        failed: results.failed.length,
        duplicates: results.duplicates.length
      },
      results: results
    });

  } catch (error) {
    console.error('Error in bulk import hospitals:', error);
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
 * Update a hospital (SuperAdmin only)
 * Updates hospital information for pending hospitals
 */
const updateHospital = async (req, res) => {
  try {
    const { hospitalId } = req.params;
    const { name, address, city, state, pincode, email, phone } = req.body;

    // Validate ID format
    const hospitalIdInt = parseInt(hospitalId);
    if (isNaN(hospitalIdInt) || hospitalIdInt <= 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid hospital ID format. Expected positive integer'
        }
      });
    }

    // Validation - required fields
    if (!name) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Name is required'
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

    // Phone validation if provided
    if (phone && !/^[\d\s\-\+\(\)]{10,15}$/.test(phone.replace(/\s/g, ''))) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid phone number format'
        }
      });
    }

    // Pincode validation if provided
    if (pincode && !/^\d{6}$/.test(pincode)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Pincode must be a 6-digit number'
        }
      });
    }

    // Find the hospital
    const hospital = await prisma.hospital.findUnique({
      where: { hospital_id: hospitalIdInt }
    });

    if (!hospital) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.USER_NOT_FOUND,
          message: 'Hospital not found'
        }
      });
    }

    // Check if email is being changed and if it conflicts with another hospital
    if (email && email !== hospital.email) {
      const existingHospital = await prisma.hospital.findFirst({
        where: { 
          email: email,
          hospital_id: { not: hospitalIdInt }
        }
      });

      if (existingHospital) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          error: {
            code: ERROR_CODES.EMAIL_EXISTS,
            message: 'Hospital with this email already exists'
          }
        });
      }
    }

    // Update the hospital
    const updatedHospital = await prisma.hospital.update({
      where: { hospital_id: hospitalIdInt },
      data: {
        name: name.trim(),
        address: address ? address.trim() : null,
        city: city ? city.trim() : null,
        state: state ? state.trim() : null,
        pincode: pincode ? pincode.trim() : null,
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
      message: 'Hospital updated successfully',
      data: updatedHospital
    });
  } catch (error) {
    console.error('Error updating hospital:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.DATABASE_ERROR,
        message: 'Failed to update hospital'
      }
    });
  }
};

module.exports = {
  getAllHospitals,
  getAllActiveHospitals,
  createHospital,
  updateHospital,
  approveHospital,
  bulkImportHospitals
};