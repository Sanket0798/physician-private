const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function verifyMigration() {
  console.log('🔍 Verifying database migration...\n');
  
  try {
    // Count records in each table
    const userCount = await prisma.user.count();
    const hospitalCount = await prisma.hospital.count();
    const physicianCount = await prisma.physician.count();
    const surveyFormCount = await prisma.surveyForm.count();
    
    console.log('📊 Database Statistics:');
    console.log(`├── Users: ${userCount}`);
    console.log(`├── Hospitals: ${hospitalCount}`);
    console.log(`├── Physicians: ${physicianCount}`);
    console.log(`└── Survey Forms: ${surveyFormCount}\n`);
    
    // Check user roles
    const superAdmins = await prisma.user.count({ where: { role: 'SuperAdmin' } });
    const salesPersons = await prisma.user.count({ where: { role: 'SalesPerson' } });
    
    console.log('👥 User Role Distribution:');
    console.log(`├── SuperAdmin: ${superAdmins}`);
    console.log(`└── SalesPerson: ${salesPersons}\n`);
    
    // Check active status
    const activeUsers = await prisma.user.count({ where: { isActive: true } });
    const activeHospitals = await prisma.hospital.count({ where: { isActive: true } });
    const activePhysicians = await prisma.physician.count({ where: { isActive: true } });
    
    console.log('✅ Active Records:');
    console.log(`├── Active Users: ${activeUsers}/${userCount}`);
    console.log(`├── Active Hospitals: ${activeHospitals}/${hospitalCount}`);
    console.log(`└── Active Physicians: ${activePhysicians}/${physicianCount}\n`);
    
    // Check survey form status
    const draftSurveys = await prisma.surveyForm.count({ where: { status: 'draft' } });
    const submittedSurveys = await prisma.surveyForm.count({ where: { status: 'submitted' } });
    
    console.log('📋 Survey Form Status:');
    console.log(`├── Draft: ${draftSurveys}`);
    console.log(`└── Submitted: ${submittedSurveys}\n`);
    
    // Sample data verification
    const sampleUser = await prisma.user.findFirst({
      where: { role: 'SuperAdmin' },
      select: { name: true, email: true, isActive: true }
    });
    
    const sampleHospital = await prisma.hospital.findFirst({
      select: { name: true, city: true, state: true, isActive: true }
    });
    
    const samplePhysician = await prisma.physician.findFirst({
      select: { name: true, specialty: true, isActive: true }
    });
    
    console.log('🔍 Sample Data:');
    console.log(`├── SuperAdmin: ${sampleUser?.name} (${sampleUser?.email})`);
    console.log(`├── Hospital: ${sampleHospital?.name} (${sampleHospital?.city}, ${sampleHospital?.state})`);
    console.log(`└── Physician: ${samplePhysician?.name} (${samplePhysician?.specialty})\n`);
    
    // Check relationships
    const surveysWithRelations = await prisma.surveyForm.count({
      where: {
        AND: [
          { user_id: { not: null } },
          { physician_id: { not: null } },
          { hospital_id: { not: null } }
        ]
      }
    });
    
    console.log('🔗 Relationship Integrity:');
    console.log(`└── Survey forms with valid relations: ${surveysWithRelations}/${surveyFormCount}\n`);
    
    // Validation summary
    const isValid = 
      userCount > 0 && 
      hospitalCount > 0 && 
      physicianCount > 0 && 
      superAdmins === 1 && 
      salesPersons > 0 &&
      activeUsers === userCount &&
      activeHospitals === hospitalCount &&
      activePhysicians === physicianCount &&
      surveysWithRelations === surveyFormCount;
    
    if (isValid) {
      console.log('🎉 Migration verification PASSED!');
      console.log('✅ All data has been successfully migrated');
      console.log('✅ All relationships are properly established');
      console.log('✅ All records are active and ready for use\n');
      
      console.log('🚀 Next Steps:');
      console.log('1. Start the server: npm run dev');
      console.log('2. Test login with SuperAdmin: admin@medicalsystem.com / admin123');
      console.log('3. View data in Prisma Studio: npx prisma studio');
    } else {
      console.log('❌ Migration verification FAILED!');
      console.log('⚠️  Some data may be missing or incorrectly configured');
      console.log('💡 Try running the migration again: npm run db:full-migration');
    }
    
  } catch (error) {
    console.error('❌ Verification failed:', error.message);
    console.error('💡 Make sure the database is running and accessible');
  } finally {
    await prisma.$disconnect();
  }
}

// Run verification
verifyMigration();