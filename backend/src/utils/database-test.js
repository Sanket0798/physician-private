const prisma = require('../config/database');

/**
 * Test database connection and basic operations
 */
async function testDatabaseConnection() {
  try {
    console.log('🔍 Testing database connection...');
    
    // Test basic connection
    await prisma.$connect();
    console.log('✅ Database connection successful');
    
    // Test query execution
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    console.log('✅ Database query execution successful');
    
    // Test table existence (this will fail if migrations haven't run)
    try {
      const userCount = await prisma.user.count();
      console.log(`✅ Users table accessible (${userCount} records)`);
      
      const physicianCount = await prisma.physician.count();
      console.log(`✅ Physicians table accessible (${physicianCount} records)`);
      
      const hospitalCount = await prisma.hospital.count();
      console.log(`✅ Hospitals table accessible (${hospitalCount} records)`);
      
      const surveyCount = await prisma.surveyForm.count();
      console.log(`✅ Survey forms table accessible (${surveyCount} records)`);
      
    } catch (tableError) {
      console.log('⚠️  Tables not found - migrations may need to be run');
      console.log('   Run: npx prisma migrate dev --name init');
    }
    
    console.log('\n🎉 Database test completed successfully!');
    
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error(error.message);
    
    console.log('\n🔧 Troubleshooting steps:');
    console.log('1. Check if MySQL server is running');
    console.log('2. Verify DATABASE_URL in .env file');
    console.log('3. Ensure database exists and user has permissions');
    console.log('4. Run database setup: node scripts/setup-database.js');
    
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run test if called directly
if (require.main === module) {
  testDatabaseConnection()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { testDatabaseConnection };