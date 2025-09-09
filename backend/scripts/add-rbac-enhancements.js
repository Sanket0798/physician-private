const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const colors = require('colors');

const prisma = new PrismaClient();

async function addRBACEnhancements() {
  console.log('🚀 Starting RBAC Enhancement Migration...'.cyan.bold);
  
  try {
    // Step 1: Add new enum values to Role enum (this needs to be done via Prisma migrate)
    console.log('📝 Note: New roles (MedicalAdvisor, ZonalBusinessManager) need to be added via Prisma migrate'.yellow);
    
    // Step 2: Add workflow columns to survey_forms table (one by one for MySQL compatibility)
    console.log('🔧 Adding workflow columns to survey_forms table...'.blue);
    
    try {
      await prisma.$executeRaw`ALTER TABLE survey_forms ADD COLUMN zbm_reviewed_by INT NULL`;
    } catch (e) {
      if (!e.message.includes('Duplicate column name')) throw e;
    }
    
    try {
      await prisma.$executeRaw`ALTER TABLE survey_forms ADD COLUMN zbm_reviewed_at DATETIME NULL`;
    } catch (e) {
      if (!e.message.includes('Duplicate column name')) throw e;
    }
    
    try {
      await prisma.$executeRaw`ALTER TABLE survey_forms ADD COLUMN zbm_comments TEXT NULL`;
    } catch (e) {
      if (!e.message.includes('Duplicate column name')) throw e;
    }
    
    try {
      await prisma.$executeRaw`ALTER TABLE survey_forms ADD COLUMN ma_reviewed_by INT NULL`;
    } catch (e) {
      if (!e.message.includes('Duplicate column name')) throw e;
    }
    
    try {
      await prisma.$executeRaw`ALTER TABLE survey_forms ADD COLUMN ma_reviewed_at DATETIME NULL`;
    } catch (e) {
      if (!e.message.includes('Duplicate column name')) throw e;
    }
    
    try {
      await prisma.$executeRaw`ALTER TABLE survey_forms ADD COLUMN ma_comments TEXT NULL`;
    } catch (e) {
      if (!e.message.includes('Duplicate column name')) throw e;
    }
    
    // Step 3: Add ZBM assignment column to users table
    console.log('👥 Adding ZBM assignment column to users table...'.blue);
    
    try {
      await prisma.$executeRaw`ALTER TABLE users ADD COLUMN assigned_zbm_id INT NULL`;
    } catch (e) {
      if (!e.message.includes('Duplicate column name')) throw e;
    }
    
    try {
      await prisma.$executeRaw`ALTER TABLE users ADD CONSTRAINT fk_users_assigned_zbm FOREIGN KEY (assigned_zbm_id) REFERENCES users(user_id) ON DELETE SET NULL`;
    } catch (e) {
      if (!e.message.includes('Duplicate key name')) throw e;
    }
    
    // Step 4: Create a default Medical Advisor user
    console.log('👨‍⚕️ Creating default Medical Advisor user...'.green);
    
    const hashedPassword = await bcrypt.hash('MedicalAdvisor@123', 10);
    
    // Check if Medical Advisor already exists
    const existingMA = await prisma.user.findFirst({
      where: { email: 'medical.advisor@medicalsystem.com' }
    });
    
    if (!existingMA) {
      await prisma.user.create({
        data: {
          email: 'medical.advisor@medicalsystem.com',
          name: 'Medical Advisor',
          password: hashedPassword,
          role: 'MedicalAdvisor',
          isActive: true,
          phone: '+1234567890'
        }
      });
      console.log('✅ Medical Advisor user created successfully'.green);
      console.log('📧 Email: medical.advisor@medicalsystem.com'.yellow);
      console.log('🔑 Password: MedicalAdvisor@123'.yellow);
    } else {
      console.log('ℹ️  Medical Advisor user already exists'.yellow);
    }
    
    // Step 5: Update existing survey forms status if needed
    console.log('📋 Updating existing survey form statuses...'.blue);
    
    const updatedForms = await prisma.surveyForm.updateMany({
      where: {
        status: 'submitted'
      },
      data: {
        status: 'submitted_to_zbm'
      }
    });
    
    console.log(`✅ Updated ${updatedForms.count} survey forms with new status`.green);
    
    // Step 6: Display summary
    console.log('\n📊 Migration Summary:'.cyan.bold);
    console.log('✅ Added workflow columns to survey_forms table'.green);
    console.log('✅ Added ZBM assignment column to users table'.green);
    console.log('✅ Created default Medical Advisor user'.green);
    console.log('✅ Updated existing survey form statuses'.green);
    
    console.log('\n🔄 Next Steps:'.yellow.bold);
    console.log('1. Run: npx prisma db push (to sync schema changes)'.yellow);
    console.log('2. Run: npx prisma generate (to update Prisma client)'.yellow);
    console.log('3. Restart the server to apply changes'.yellow);
    
    console.log('\n🎉 RBAC Enhancement Migration completed successfully!'.green.bold);
    
  } catch (error) {
    console.error('❌ Migration failed:'.red.bold, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the migration
if (require.main === module) {
  addRBACEnhancements()
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

module.exports = { addRBACEnhancements };