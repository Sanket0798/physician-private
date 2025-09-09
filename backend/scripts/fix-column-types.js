const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function fixColumnTypes() {
  try {
    console.log('🔧 Fixing column types from TEXT to DATETIME...'.yellow);

    // First, let's see what we're working with
    console.log('📋 Current column types:'.yellow);
    const columnInfo = await prisma.$queryRaw`
      SELECT COLUMN_NAME, DATA_TYPE, COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'survey_forms' 
      AND COLUMN_NAME IN ('created_at', 'updated_at')
    `;
    console.log(columnInfo);

    // Convert the TEXT column to DATETIME
    console.log('\n🔧 Converting created_at from TEXT to DATETIME...'.yellow);
    
    try {
      // Alter the column type
      await prisma.$executeRaw`
        ALTER TABLE survey_forms 
        MODIFY COLUMN created_at DATETIME
      `;
      console.log('✅ Successfully converted created_at to DATETIME'.green);
    } catch (error) {
      console.log('❌ Error converting column:'.red, error.message);
      
      // Try a safer approach - create new column and copy data
      console.log('🔄 Trying alternative approach...'.yellow);
      
      try {
        // Add temporary column
        await prisma.$executeRaw`
          ALTER TABLE survey_forms 
          ADD COLUMN created_at_temp DATETIME
        `;
        
        // Copy converted data
        await prisma.$executeRaw`
          UPDATE survey_forms 
          SET created_at_temp = STR_TO_DATE(created_at, '%Y-%m-%d %H:%i:%s')
        `;
        
        // Drop old column
        await prisma.$executeRaw`
          ALTER TABLE survey_forms 
          DROP COLUMN created_at
        `;
        
        // Rename new column
        await prisma.$executeRaw`
          ALTER TABLE survey_forms 
          CHANGE COLUMN created_at_temp created_at DATETIME
        `;
        
        console.log('✅ Successfully converted using alternative method'.green);
      } catch (altError) {
        console.log('❌ Alternative method also failed:'.red, altError.message);
      }
    }

    // Verify the fix
    console.log('\n📋 Updated column types:'.yellow);
    const updatedColumnInfo = await prisma.$queryRaw`
      SELECT COLUMN_NAME, DATA_TYPE, COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'survey_forms' 
      AND COLUMN_NAME IN ('created_at', 'updated_at')
    `;
    console.log(updatedColumnInfo);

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
      console.log('❌ Query still failing:'.red, error.message);
    }

  } catch (error) {
    console.error('❌ Error during column type fix:'.red, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the fix if this file is executed directly
if (require.main === module) {
  fixColumnTypes()
    .then(() => {
      console.log('\nColumn type fix completed!'.green);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Column type fix failed:'.red, error);
      process.exit(1);
    });
}

module.exports = fixColumnTypes;