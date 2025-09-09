const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function fixAllDateTimeCorruption() {
  try {
    console.log('🔍 Comprehensive datetime corruption fix...'.yellow);

    // Fix survey_forms table
    console.log('\n🔧 Fixing survey_forms table...'.yellow);
    try {
      const fixedSurveyForms = await prisma.$executeRaw`
        UPDATE survey_forms 
        SET created_at = NOW(), updated_at = NOW()
        WHERE created_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' 
        OR updated_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
      `;
      console.log(`✅ Fixed ${fixedSurveyForms} corrupted records in survey_forms`.green);
    } catch (error) {
      console.log('❌ Error fixing survey_forms:'.red, error.message);
    }

    // Fix survey_form_unique table
    console.log('\n🔧 Fixing survey_form_unique table...'.yellow);
    try {
      const fixedUniqueforms = await prisma.$executeRaw`
        UPDATE survey_form_unique 
        SET created_at = NOW(), updated_at = NOW()
        WHERE created_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' 
        OR updated_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
      `;
      console.log(`✅ Fixed ${fixedUniqueforms} corrupted records in survey_form_unique`.green);
    } catch (error) {
      console.log('❌ Error fixing survey_form_unique:'.red, error.message);
    }

    // Fix users table
    console.log('\n🔧 Fixing users table...'.yellow);
    try {
      const fixedUsers = await prisma.$executeRaw`
        UPDATE users 
        SET created_at = NOW(), updated_at = NOW()
        WHERE created_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' 
        OR updated_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
      `;
      console.log(`✅ Fixed ${fixedUsers} corrupted records in users`.green);
    } catch (error) {
      console.log('❌ Error fixing users:'.red, error.message);
    }

    // Fix physicians table
    console.log('\n🔧 Fixing physicians table...'.yellow);
    try {
      const fixedPhysicians = await prisma.$executeRaw`
        UPDATE physicians 
        SET created_at = NOW(), updated_at = NOW()
        WHERE created_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' 
        OR updated_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
      `;
      console.log(`✅ Fixed ${fixedPhysicians} corrupted records in physicians`.green);
    } catch (error) {
      console.log('❌ Error fixing physicians:'.red, error.message);
    }

    // Fix hospitals table
    console.log('\n🔧 Fixing hospitals table...'.yellow);
    try {
      const fixedHospitals = await prisma.$executeRaw`
        UPDATE hospitals 
        SET created_at = NOW(), updated_at = NOW()
        WHERE created_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' 
        OR updated_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
      `;
      console.log(`✅ Fixed ${fixedHospitals} corrupted records in hospitals`.green);
    } catch (error) {
      console.log('❌ Error fixing hospitals:'.red, error.message);
    }

    console.log('\n🎉 Comprehensive datetime corruption fix completed!'.green);

    // Test the fix
    console.log('\n🧪 Testing survey forms query...'.yellow);
    try {
      const testQuery = await prisma.surveyForm.findMany({
        take: 1,
        select: { id: true, created_at: true }
      });
      console.log('✅ Survey forms query test successful!'.green);
      console.log(`   Found ${testQuery.length} record(s)`.cyan);
    } catch (error) {
      console.log('❌ Survey forms query still failing:'.red, error.message);
    }

  } catch (error) {
    console.error('❌ Error during comprehensive datetime fix:'.red, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the fix if this file is executed directly
if (require.main === module) {
  fixAllDateTimeCorruption()
    .then(() => {
      console.log('Comprehensive fix completed successfully!'.green);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Comprehensive fix failed:'.red, error);
      process.exit(1);
    });
}

module.exports = fixAllDateTimeCorruption;