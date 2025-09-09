require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function verifyDatabaseHealth() {
  try {
    console.log('🔍 Comprehensive Database Health Check...'.yellow);

    // 1. Check total record counts
    console.log('\n📊 Record Counts:'.blue);
    const surveyFormsCount = await prisma.surveyForm.count();
    const usersCount = await prisma.user.count();
    const physiciansCount = await prisma.physician.count();
    const hospitalsCount = await prisma.hospital.count();

    console.log(`  Survey Forms: ${surveyFormsCount}`.cyan);
    console.log(`  Users: ${usersCount}`.cyan);
    console.log(`  Physicians: ${physiciansCount}`.cyan);
    console.log(`  Hospitals: ${hospitalsCount}`.cyan);

    // 2. Check timestamp distribution
    console.log('\n📅 Timestamp Distribution:'.blue);
    const timestampStats = await prisma.$queryRaw`
      SELECT 
        MIN(created_at) as earliest,
        MAX(created_at) as latest,
        COUNT(*) as total_records
      FROM survey_forms
    `;

    const stats = timestampStats[0];
    console.log(`  Earliest: ${stats.earliest}`.cyan);
    console.log(`  Latest: ${stats.latest}`.cyan);
    console.log(`  Total Records: ${stats.total_records}`.cyan);

    // 3. Check for duplicate timestamps
    console.log('\n🔍 Checking for Duplicate Timestamps:'.blue);
    const duplicates = await prisma.$queryRaw`
      SELECT created_at, COUNT(*) as count 
      FROM survey_forms 
      GROUP BY created_at 
      HAVING COUNT(*) > 5
      ORDER BY count DESC
      LIMIT 5
    `;

    if (duplicates.length > 0) {
      console.log('⚠️  Found some duplicate timestamps:'.yellow);
      duplicates.forEach(dup => {
        console.log(`    ${dup.created_at}: ${dup.count} records`.yellow);
      });
    } else {
      console.log('✅ No concerning duplicate timestamps found'.green);
    }

    // 4. Sample recent records
    console.log('\n📋 Sample Recent Records:'.blue);
    const recentRecords = await prisma.surveyForm.findMany({
      take: 5,
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        created_at: true,
        updated_at: true,
        status: true,
        user: { select: { name: true } },
        physician: { select: { name: true } },
        hospital: { select: { name: true } }
      }
    });

    recentRecords.forEach(record => {
      console.log(`  ID ${record.id}: ${record.created_at.toISOString().slice(0,19)} | ${record.status} | User: ${record.user.name}`.cyan);
    });

    // 5. Check data integrity
    console.log('\n🔍 Data Integrity Check:'.blue);
    const integrityCheck = await prisma.$queryRaw`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN created_at IS NULL THEN 1 END) as null_created,
        COUNT(CASE WHEN updated_at IS NULL THEN 1 END) as null_updated,
        COUNT(CASE WHEN updated_at < created_at THEN 1 END) as invalid_sequence
      FROM survey_forms
    `;

    const integrity = integrityCheck[0];
    console.log(`  Total Records: ${integrity.total}`.cyan);
    console.log(`  NULL created_at: ${integrity.null_created}`.cyan);
    console.log(`  NULL updated_at: ${integrity.null_updated}`.cyan);
    console.log(`  Invalid sequences: ${integrity.invalid_sequence}`.cyan);

    // 6. Test API functionality
    console.log('\n🧪 Testing API Functionality:'.blue);
    try {
      const testQuery = await prisma.surveyForm.findMany({
        take: 1,
        include: {
          user: true,
          physician: true,
          hospital: true
        }
      });
      console.log('✅ Complex queries working properly'.green);
    } catch (error) {
      console.log('❌ API functionality issue:'.red, error.message);
    }

    // 7. Check reset token fields
    console.log('\n🔐 Reset Token Fields Check:'.blue);
    const resetTokenCheck = await prisma.$queryRaw`
      SELECT 
        COUNT(*) as total_users,
        COUNT(reset_token) as users_with_token,
        COUNT(reset_token_expires) as users_with_expiry
      FROM users
    `;

    const tokenStats = resetTokenCheck[0];
    console.log(`  Total Users: ${tokenStats.total_users}`.cyan);
    console.log(`  Users with reset token: ${tokenStats.users_with_token}`.cyan);
    console.log(`  Users with token expiry: ${tokenStats.users_with_expiry}`.cyan);

    console.log('\n🎉 Database Health Check Complete!'.green);

    // Overall assessment
    const isHealthy = 
      surveyFormsCount > 0 && 
      integrity.null_created === 0 && 
      integrity.null_updated === 0 && 
      integrity.invalid_sequence === 0;

    if (isHealthy) {
      console.log('\n✅ DATABASE IS HEALTHY AND PRODUCTION READY!'.green.bold);
    } else {
      console.log('\n⚠️  DATABASE NEEDS ATTENTION BEFORE PRODUCTION'.yellow.bold);
    }

  } catch (error) {
    console.error('❌ Error during health check:'.red, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the health check if this file is executed directly
if (require.main === module) {
  verifyDatabaseHealth()
    .then(() => {
      console.log('\nHealth check completed!'.green);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Health check failed:'.red, error);
      process.exit(1);
    });
}

module.exports = verifyDatabaseHealth;