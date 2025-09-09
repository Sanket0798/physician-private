const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function checkSchemaMismatch() {
  try {
    console.log('🔍 Checking schema mismatch...'.yellow);

    // Check what tables actually exist
    const tables = await prisma.$queryRaw`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = DATABASE()
      ORDER BY TABLE_NAME
    `;

    console.log('\n📋 Actual database tables:'.blue);
    tables.forEach(table => {
      console.log(`  - ${table.TABLE_NAME}`.cyan);
    });

    // Check survey_forms table structure
    console.log('\n🔍 Checking survey_forms table structure...'.yellow);
    const surveyFormsColumns = await prisma.$queryRaw`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = 'survey_forms'
      ORDER BY ORDINAL_POSITION
    `;

    console.log('📋 survey_forms columns:'.blue);
    surveyFormsColumns.forEach(col => {
      console.log(`  - ${col.COLUMN_NAME}: ${col.DATA_TYPE} (nullable: ${col.IS_NULLABLE})`.cyan);
    });

    // Check if there are any records in survey_forms
    const surveyFormsCount = await prisma.$queryRaw`
      SELECT COUNT(*) as count FROM survey_forms
    `;
    console.log(`\n📊 survey_forms record count: ${surveyFormsCount[0].count}`.green);

    // Check survey_form_unique table structure
    console.log('\n🔍 Checking survey_form_unique table structure...'.yellow);
    const uniqueFormsColumns = await prisma.$queryRaw`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = 'survey_form_unique'
      ORDER BY ORDINAL_POSITION
    `;

    console.log('📋 survey_form_unique columns:'.blue);
    uniqueFormsColumns.forEach(col => {
      console.log(`  - ${col.COLUMN_NAME}: ${col.DATA_TYPE} (nullable: ${col.IS_NULLABLE})`.cyan);
    });

    // Check if there are any records in survey_form_unique
    const uniqueFormsCount = await prisma.$queryRaw`
      SELECT COUNT(*) as count FROM survey_form_unique
    `;
    console.log(`\n📊 survey_form_unique record count: ${uniqueFormsCount[0].count}`.green);

    // Sample some datetime values to see the format
    console.log('\n🔍 Sample datetime values from survey_forms:'.yellow);
    try {
      const sampleDates = await prisma.$queryRaw`
        SELECT id, created_at, updated_at 
        FROM survey_forms 
        LIMIT 3
      `;
      sampleDates.forEach(record => {
        console.log(`  ID ${record.id}: created_at="${record.created_at}", updated_at="${record.updated_at}"`.cyan);
      });
    } catch (error) {
      console.log('❌ Error sampling survey_forms dates:'.red, error.message);
    }

    console.log('\n🔍 Sample datetime values from survey_form_unique:'.yellow);
    try {
      const sampleUniqueDates = await prisma.$queryRaw`
        SELECT id, created_at, updated_at 
        FROM survey_form_unique 
        LIMIT 3
      `;
      sampleUniqueDates.forEach(record => {
        console.log(`  ID ${record.id}: created_at="${record.created_at}", updated_at="${record.updated_at}"`.cyan);
      });
    } catch (error) {
      console.log('❌ Error sampling survey_form_unique dates:'.red, error.message);
    }

  } catch (error) {
    console.error('❌ Error during schema check:'.red, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the check if this file is executed directly
if (require.main === module) {
  checkSchemaMismatch()
    .then(() => {
      console.log('\nSchema check completed!'.green);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Schema check failed:'.red, error);
      process.exit(1);
    });
}

module.exports = checkSchemaMismatch;