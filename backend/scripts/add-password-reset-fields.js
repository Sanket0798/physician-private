const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function addPasswordResetFields() {
  try {
    console.log('🔄 Adding password reset fields to users table...'.yellow);

    // Check if the columns already exist
    const result = await prisma.$queryRaw`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'users' 
      AND TABLE_SCHEMA = DATABASE()
      AND COLUMN_NAME IN ('reset_token', 'reset_token_expires')
    `;

    if (result.length === 2) {
      console.log('✅ Password reset fields already exist in users table'.green);
      return;
    }

    // Add the columns if they don't exist
    if (result.length === 0) {
      await prisma.$executeRaw`
        ALTER TABLE users 
        ADD COLUMN reset_token VARCHAR(255) NULL,
        ADD COLUMN reset_token_expires DATETIME NULL
      `;
      console.log('✅ Successfully added password reset fields to users table'.green);
    } else {
      // Partial columns exist, add missing ones
      const existingColumns = result.map(row => row.COLUMN_NAME);
      
      if (!existingColumns.includes('reset_token')) {
        await prisma.$executeRaw`ALTER TABLE users ADD COLUMN reset_token VARCHAR(255) NULL`;
        console.log('✅ Added reset_token column'.green);
      }
      
      if (!existingColumns.includes('reset_token_expires')) {
        await prisma.$executeRaw`ALTER TABLE users ADD COLUMN reset_token_expires DATETIME NULL`;
        console.log('✅ Added reset_token_expires column'.green);
      }
    }

    console.log('🎉 Password reset fields migration completed successfully!'.green);

  } catch (error) {
    console.error('❌ Error adding password reset fields:'.red, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the migration if this file is executed directly
if (require.main === module) {
  addPasswordResetFields()
    .then(() => {
      console.log('Migration completed successfully!'.green);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:'.red, error);
      process.exit(1);
    });
}

module.exports = addPasswordResetFields;