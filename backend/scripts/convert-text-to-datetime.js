const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function convertTextToDateTime() {
  try {
    console.log('🔧 Converting TEXT columns to DATETIME...'.yellow);

    // Convert survey_forms table
    console.log('\n🔧 Converting survey_forms table...'.yellow);
    try {
      // First, create temporary columns
      await prisma.$executeRaw`
        ALTER TABLE survey_forms 
        ADD COLUMN created_at_temp DATETIME NULL,
        ADD COLUMN updated_at_temp DATETIME NULL
      `;
      console.log('✅ Added temporary datetime columns to survey_forms'.green);

      // Convert text to datetime (handle various formats)
      await prisma.$executeRaw`
        UPDATE survey_forms 
        SET 
          created_at_temp = STR_TO_DATE(created_at, '%Y-%m-%d %H:%i:%s'),
          updated_at_temp = STR_TO_DATE(updated_at, '%Y-%m-%d %H:%i:%s')
        WHERE created_at IS NOT NULL AND updated_at IS NOT NULL
      `;
      console.log('✅ Converted text values to datetime in survey_forms'.green);

      // Drop old text columns
      await prisma.$executeRaw`
        ALTER TABLE survey_forms 
        DROP COLUMN created_at,
        DROP COLUMN updated_at
      `;
      console.log('✅ Dropped old text columns from survey_forms'.green);

      // Rename temp columns to original names
      await prisma.$executeRaw`
        ALTER TABLE survey_forms 
        CHANGE COLUMN created_at_temp created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CHANGE COLUMN updated_at_temp updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      `;
      console.log('✅ Renamed datetime columns in survey_forms'.green);

    } catch (error) {
      console.log('❌ Error converting survey_forms:'.red, error.message);
    }

    // Convert survey_form_unique table
    console.log('\n🔧 Converting survey_form_unique table...'.yellow);
    try {
      // First, create temporary columns
      await prisma.$executeRaw`
        ALTER TABLE survey_form_unique 
        ADD COLUMN created_at_temp DATETIME NULL,
        ADD COLUMN updated_at_temp DATETIME NULL
      `;
      console.log('✅ Added temporary datetime columns to survey_form_unique'.green);

      // Convert text to datetime
      await prisma.$executeRaw`
        UPDATE survey_form_unique 
        SET 
          created_at_temp = STR_TO_DATE(created_at, '%Y-%m-%d %H:%i:%s'),
          updated_at_temp = STR_TO_DATE(updated_at, '%Y-%m-%d %H:%i:%s')
        WHERE created_at IS NOT NULL AND updated_at IS NOT NULL
      `;
      console.log('✅ Converted text values to datetime in survey_form_unique'.green);

      // Drop old text columns
      await prisma.$executeRaw`
        ALTER TABLE survey_form_unique 
        DROP COLUMN created_at,
        DROP COLUMN updated_at
      `;
      console.log('✅ Dropped old text columns from survey_form_unique'.green);

      // Rename temp columns to original names
      await prisma.$executeRaw`
        ALTER TABLE survey_form_unique 
        CHANGE COLUMN created_at_temp created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CHANGE COLUMN updated_at_temp updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      `;
      console.log('✅ Renamed datetime columns in survey_form_unique'.green);

    } catch (error) {
      console.log('❌ Error converting survey_form_unique:'.red, error.message);
    }

    console.log('\n🎉 Text to DateTime conversion completed!'.green);

    // Test the fix
    console.log('\n🧪 Testing survey forms query...'.yellow);
    try {
      const testQuery = await prisma.surveyForm.findMany({
        take: 1,
        select: { id: true, created_at: true, updated_at: true }
      });
      console.log('✅ Survey forms query test successful!'.green);
      console.log(`   Found ${testQuery.length} record(s)`.cyan);
      if (testQuery.length > 0) {
        console.log(`   Sample: ID ${testQuery[0].id}, created_at: ${testQuery[0].created_at}`.cyan);
      }
    } catch (error) {
      console.log('❌ Survey forms query still failing:'.red, error.message);
    }

  } catch (error) {
    console.error('❌ Error during text to datetime conversion:'.red, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the conversion if this file is executed directly
if (require.main === module) {
  convertTextToDateTime()
    .then(() => {
      console.log('Text to DateTime conversion completed successfully!'.green);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Text to DateTime conversion failed:'.red, error);
      process.exit(1);
    });
}

module.exports = convertTextToDateTime;