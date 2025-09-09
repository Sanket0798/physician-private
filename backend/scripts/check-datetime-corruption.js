const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function checkDateTimeCorruption() {
  try {
    console.log('🔍 Checking for datetime corruption (READ-ONLY)...'.yellow);
    console.log('This script will NOT make any changes, just show what needs fixing.\n'.cyan);

    let totalCorrupted = 0;

    // Check survey_forms table
    console.log('📋 Checking survey_forms table...'.yellow);
    try {
      const corruptedSurveyForms = await prisma.$queryRaw`
        SELECT COUNT(*) as count FROM survey_forms 
        WHERE created_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' 
        OR updated_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
      `;
      const count = Number(corruptedSurveyForms[0].count);
      totalCorrupted += count;
      
      if (count > 0) {
        console.log(`   ❌ Found ${count} corrupted datetime records`.red);
        
        // Show examples of corrupted data
        const examples = await prisma.$queryRaw`
          SELECT id, created_at, updated_at FROM survey_forms 
          WHERE created_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' 
          OR updated_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
          LIMIT 3
        `;
        console.log('   Examples of corrupted data:'.gray);
        examples.forEach(row => {
          console.log(`     ID ${row.id}: created_at="${row.created_at}", updated_at="${row.updated_at}"`.gray);
        });
      } else {
        console.log('   ✅ No corrupted datetime records found'.green);
      }
    } catch (error) {
      console.log('   ❌ Error checking survey_forms:'.red, error.message);
    }

    // Check survey_form_unique table
    console.log('\n📋 Checking survey_form_unique table...'.yellow);
    try {
      const corruptedUnique = await prisma.$queryRaw`
        SELECT COUNT(*) as count FROM survey_form_unique 
        WHERE created_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' 
        OR updated_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
      `;
      const count = Number(corruptedUnique[0].count);
      totalCorrupted += count;
      
      if (count > 0) {
        console.log(`   ❌ Found ${count} corrupted datetime records`.red);
      } else {
        console.log('   ✅ No corrupted datetime records found'.green);
      }
    } catch (error) {
      console.log('   ❌ Error checking survey_form_unique:'.red, error.message);
    }

    // Check users table
    console.log('\n📋 Checking users table...'.yellow);
    try {
      const corruptedUsers = await prisma.$queryRaw`
        SELECT COUNT(*) as count FROM users 
        WHERE created_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' 
        OR updated_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
      `;
      const count = Number(corruptedUsers[0].count);
      totalCorrupted += count;
      
      if (count > 0) {
        console.log(`   ❌ Found ${count} corrupted datetime records`.red);
      } else {
        console.log('   ✅ No corrupted datetime records found'.green);
      }
    } catch (error) {
      console.log('   ❌ Error checking users:'.red, error.message);
    }

    // Check physicians table
    console.log('\n📋 Checking physicians table...'.yellow);
    try {
      const corruptedPhysicians = await prisma.$queryRaw`
        SELECT COUNT(*) as count FROM physicians 
        WHERE created_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' 
        OR updated_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
      `;
      const count = Number(corruptedPhysicians[0].count);
      totalCorrupted += count;
      
      if (count > 0) {
        console.log(`   ❌ Found ${count} corrupted datetime records`.red);
      } else {
        console.log('   ✅ No corrupted datetime records found'.green);
      }
    } catch (error) {
      console.log('   ❌ Error checking physicians:'.red, error.message);
    }

    // Check hospitals table
    console.log('\n📋 Checking hospitals table...'.yellow);
    try {
      const corruptedHospitals = await prisma.$queryRaw`
        SELECT COUNT(*) as count FROM hospitals 
        WHERE created_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' 
        OR updated_at NOT REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
      `;
      const count = Number(corruptedHospitals[0].count);
      totalCorrupted += count;
      
      if (count > 0) {
        console.log(`   ❌ Found ${count} corrupted datetime records`.red);
      } else {
        console.log('   ✅ No corrupted datetime records found'.green);
      }
    } catch (error) {
      console.log('   ❌ Error checking hospitals:'.red, error.message);
    }

    // Summary
    console.log('\n' + '='.repeat(50));
    if (totalCorrupted > 0) {
      console.log(`📊 TOTAL CORRUPTED RECORDS: ${totalCorrupted}`.red.bold);
      console.log('\n💡 To fix these issues, run:'.yellow);
      console.log('   node scripts/fix-all-datetime-corruption.js'.cyan);
      console.log('\n⚠️  Note: Fixing will set corrupted timestamps to current time'.yellow);
    } else {
      console.log('🎉 NO CORRUPTED DATETIME RECORDS FOUND!'.green.bold);
      console.log('Your database datetime fields are all properly formatted.'.green);
    }

  } catch (error) {
    console.error('❌ Error during datetime corruption check:'.red, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the check if this file is executed directly
if (require.main === module) {
  checkDateTimeCorruption()
    .then(() => {
      console.log('\nDatetime corruption check completed!'.green);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Datetime corruption check failed:'.red, error);
      process.exit(1);
    });
}

module.exports = checkDateTimeCorruption;