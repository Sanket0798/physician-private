const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function fixDateTimeCorruption() {
  try {
    console.log('🔍 Checking for datetime corruption in survey forms...'.yellow);

    // First, let's see what tables exist
    const tables = await prisma.$queryRaw`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME LIKE '%survey%'
    `;

    console.log('📋 Found survey-related tables:'.blue);
    tables.forEach(table => {
      console.log(`  - ${table.TABLE_NAME}`.cyan);
    });

    // Check for corrupted data in survey_forms table
    console.log('\n🔍 Checking survey_forms table...'.yellow);
    
    try {
      const validForms = await prisma.surveyForm.findMany({
        select: { id: true, created_at: true },
        take: 5
      });
      console.log(`✅ Found ${validForms.length} valid records in survey_forms`.green);
    } catch (error) {
      console.log('❌ Error accessing survey_forms:'.red, error.message);
    }

    // Check if survey_form_unique table exists and has corrupted data
    console.log('\n🔍 Checking survey_form_unique table...'.yellow);
    
    try {
      const corruptedRecords = await prisma.$queryRaw`
        SELECT id, created_at 
        FROM survey_form_unique 
        WHERE created_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
        LIMIT 10
      `;
      
      if (corruptedRecords.length > 0) {
        console.log(`🚨 Found ${corruptedRecords.length} corrupted datetime records:`.red);
        corruptedRecords.forEach(record => {
          console.log(`  ID: ${record.id}, created_at: "${record.created_at}"`.red);
        });

        // Fix the corrupted data
        console.log('\n🔧 Fixing corrupted datetime values...'.yellow);
        
        const fixResult = await prisma.$executeRaw`
          UPDATE survey_form_unique 
          SET created_at = NOW() 
          WHERE created_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
        `;
        
        console.log(`✅ Fixed ${fixResult} corrupted datetime records`.green);
      } else {
        console.log('✅ No corrupted datetime records found in survey_form_unique'.green);
      }
    } catch (error) {
      console.log('❌ Error checking survey_form_unique:'.red, error.message);
    }

    console.log('\n🎉 Datetime corruption check completed!'.green);

  } catch (error) {
    console.error('❌ Error during datetime corruption fix:'.red, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the fix if this file is executed directly
if (require.main === module) {
  fixDateTimeCorruption()
    .then(() => {
      console.log('Fix completed successfully!'.green);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Fix failed:'.red, error);
      process.exit(1);
    });
}

module.exports = fixDateTimeCorruption;