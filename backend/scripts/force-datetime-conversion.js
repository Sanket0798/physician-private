const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function forceDateTimeConversion() {
  try {
    console.log('🔧 Force converting all datetime strings to proper DATETIME...'.yellow);

    // Get all records and convert them properly
    console.log('📋 Converting survey_forms created_at values...'.yellow);
    
    // Use CAST to force conversion to DATETIME
    const result = await prisma.$executeRaw`
      UPDATE survey_forms 
      SET created_at = CAST(created_at AS DATETIME)
      WHERE created_at IS NOT NULL
    `;
    
    console.log(`✅ Processed ${result} records in survey_forms`.green);

    // Test the fix
    console.log('\n🧪 Testing survey forms query...'.yellow);
    try {
      const testQuery = await prisma.surveyForm.findMany({
        take: 2,
        select: { id: true, created_at: true, updated_at: true }
      });
      console.log('✅ SUCCESS! Survey forms query now works!'.green);
      console.log('Sample data:', testQuery);
    } catch (error) {
      console.log('❌ Still failing:'.red, error.message);
      
      // Check column types
      console.log('\n🔍 Checking column types...'.yellow);
      const columnInfo = await prisma.$queryRaw`
        SELECT COLUMN_NAME, DATA_TYPE, COLUMN_TYPE 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = 'survey_forms' 
        AND COLUMN_NAME IN ('created_at', 'updated_at')
      `;
      console.log('Column info:', columnInfo);
    }

  } catch (error) {
    console.error('❌ Error during force datetime conversion:'.red, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the fix if this file is executed directly
if (require.main === module) {
  forceDateTimeConversion()
    .then(() => {
      console.log('\nForce datetime conversion completed!'.green);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Force datetime conversion failed:'.red, error);
      process.exit(1);
    });
}

module.exports = forceDateTimeConversion;