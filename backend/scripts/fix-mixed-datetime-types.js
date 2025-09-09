const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function fixMixedDateTimeTypes() {
  try {
    console.log('🔍 Fixing mixed datetime types...'.yellow);
    console.log('Converting string datetime values to proper MySQL DATETIME format\n'.cyan);

    // Fix survey_forms table - convert string datetimes to proper format
    console.log('🔧 Fixing survey_forms table...'.yellow);
    try {
      // Update records where created_at is stored as string
      const fixedCreatedAt = await prisma.$executeRaw`
        UPDATE survey_forms 
        SET created_at = STR_TO_DATE(created_at, '%Y-%m-%d %H:%i:%s.%f')
        WHERE created_at REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]+$'
      `;
      console.log(`✅ Fixed ${fixedCreatedAt} created_at string values`.green);

      // Update records where updated_at is stored as string  
      const fixedUpdatedAt = await prisma.$executeRaw`
        UPDATE survey_forms 
        SET updated_at = STR_TO_DATE(updated_at, '%Y-%m-%d %H:%i:%s.%f')
        WHERE updated_at REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]+$'
      `;
      console.log(`✅ Fixed ${fixedUpdatedAt} updated_at string values`.green);

    } catch (error) {
      console.log('❌ Error fixing survey_forms:'.red, error.message);
    }

    // Test the fix
    console.log('\n🧪 Testing survey forms query...'.yellow);
    try {
      const testQuery = await prisma.surveyForm.findMany({
        take: 3,
        select: { id: true, created_at: true, updated_at: true }
      });
      console.log('✅ Survey forms query test successful!'.green);
      console.log('Sample data:', testQuery);
    } catch (error) {
      console.log('❌ Survey forms query still failing:'.red, error.message);
      
      // Show what the data looks like now
      console.log('\n🔍 Checking raw data after fix...'.yellow);
      const rawCheck = await prisma.$queryRaw`SELECT id, created_at, updated_at FROM survey_forms LIMIT 3`;
      console.log('Raw data:', rawCheck);
    }

  } catch (error) {
    console.error('❌ Error during mixed datetime types fix:'.red, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the fix if this file is executed directly
if (require.main === module) {
  fixMixedDateTimeTypes()
    .then(() => {
      console.log('\nMixed datetime types fix completed!'.green);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Mixed datetime types fix failed:'.red, error);
      process.exit(1);
    });
}

module.exports = fixMixedDateTimeTypes;