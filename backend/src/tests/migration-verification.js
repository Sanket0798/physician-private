const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function verifyMigrations() {
  console.log('🔍 Verifying database migrations and schema...\n');

  try {
    // Test 1: Verify all tables exist
    console.log('1️⃣ Verifying table existence...');
    
    const tables = [
      { name: 'users', model: 'user' },
      { name: 'physicians', model: 'physician' },
      { name: 'hospitals', model: 'hospital' },
      { name: 'survey_forms', model: 'surveyForm' }
    ];

    for (const table of tables) {
      try {
        const count = await prisma[table.model].count();
        console.log(`   ✅ Table '${table.name}' exists with ${count} records`);
      } catch (error) {
        console.log(`   ❌ Table '${table.name}' missing or inaccessible:`, error.message);
      }
    }

    // Test 2: Verify column structure for Users table
    console.log('\n2️⃣ Verifying Users table structure...');
    const sampleUser = await prisma.user.findFirst();
    if (sampleUser) {
      const userFields = Object.keys(sampleUser);
      const expectedUserFields = [
        'user_id', 'email', 'phone', 'name', 'password', 
        'role', 'isActive', 'created_at', 'updated_at'
      ];
      
      const missingFields = expectedUserFields.filter(field => !userFields.includes(field));
      const extraFields = userFields.filter(field => !expectedUserFields.includes(field));
      
      if (missingFields.length === 0 && extraFields.length === 0) {
        console.log('   ✅ Users table structure is correct');
      } else {
        console.log('   ⚠️  Users table structure issues:');
        if (missingFields.length > 0) {
          console.log(`      Missing fields: ${missingFields.join(', ')}`);
        }
        if (extraFields.length > 0) {
          console.log(`      Extra fields: ${extraFields.join(', ')}`);
        }
      }
    }

    // Test 3: Verify SurveyForm table has all statistical fields
    console.log('\n3️⃣ Verifying SurveyForm table structure...');
    const sampleSurvey = await prisma.surveyForm.findFirst();
    if (sampleSurvey) {
      const surveyFields = Object.keys(sampleSurvey);
      
      // Check for key statistical fields
      const keyStatFields = [
        'no_of_patients_in_month',
        'no_of_bmt_patients',
        'percentage_of_patients_getting_inj_cyclosporine',
        'percentage_of_patients_developing_acute_gvhd',
        'overall_survival_at_1_year',
        'transplant_related_mortality_at_100_days'
      ];
      
      const missingStatFields = keyStatFields.filter(field => !surveyFields.includes(field));
      
      if (missingStatFields.length === 0) {
        console.log('   ✅ SurveyForm table has all required statistical fields');
        console.log(`   📊 Total fields in SurveyForm: ${surveyFields.length}`);
      } else {
        console.log('   ❌ Missing statistical fields:', missingStatFields.join(', '));
      }
    }

    // Test 4: Verify foreign key relationships
    console.log('\n4️⃣ Verifying foreign key relationships...');
    
    // Test User -> Physician relationship
    const userWithPhysicians = await prisma.user.findFirst({
      include: {
        created_physicians: true
      }
    });
    console.log(`   ✅ User -> Physicians relationship: ${userWithPhysicians?.created_physicians?.length || 0} physicians`);

    // Test User -> Hospital relationship
    const userWithHospitals = await prisma.user.findFirst({
      include: {
        created_hospitals: true
      }
    });
    console.log(`   ✅ User -> Hospitals relationship: ${userWithHospitals?.created_hospitals?.length || 0} hospitals`);

    // Test SurveyForm relationships
    const surveyWithRelations = await prisma.surveyForm.findFirst({
      include: {
        user: true,
        physician: true,
        hospital: true
      }
    });
    
    if (surveyWithRelations) {
      console.log('   ✅ SurveyForm relationships working:');
      console.log(`      - User: ${surveyWithRelations.user.name}`);
      console.log(`      - Physician: ${surveyWithRelations.physician.name}`);
      console.log(`      - Hospital: ${surveyWithRelations.hospital.name}`);
    }

    // Test 5: Verify indexes and constraints
    console.log('\n5️⃣ Verifying database constraints...');
    
    // Test unique email constraint
    try {
      await prisma.user.create({
        data: {
          email: 'admin@medicalsystem.com', // Duplicate
          name: 'Test Duplicate',
          password: 'test123'
        }
      });
      console.log('   ❌ Unique email constraint not working');
    } catch (error) {
      if (error.code === 'P2002') {
        console.log('   ✅ Unique email constraint working');
      }
    }

    // Test 6: Verify enum values
    console.log('\n6️⃣ Verifying enum constraints...');
    const roles = await prisma.user.findMany({
      select: { role: true },
      distinct: ['role']
    });
    
    const validRoles = ['SuperAdmin', 'SalesPerson'];
    const foundRoles = roles.map(r => r.role).filter(r => r !== null);
    const invalidRoles = foundRoles.filter(role => !validRoles.includes(role));
    
    if (invalidRoles.length === 0) {
      console.log(`   ✅ Role enum working correctly. Found roles: ${foundRoles.join(', ')}`);
    } else {
      console.log(`   ❌ Invalid roles found: ${invalidRoles.join(', ')}`);
    }

    // Test 7: Verify data types and defaults
    console.log('\n7️⃣ Verifying data types and defaults...');
    
    const newUser = await prisma.user.create({
      data: {
        email: 'datatype-test@test.com',
        name: 'Data Type Test User',
        password: 'test123'
      }
    });
    
    // Check defaults
    const checks = [
      { field: 'isActive', expected: false, actual: newUser.isActive },
      { field: 'user_id', expected: 'string', actual: typeof newUser.user_id },
      { field: 'created_at', expected: 'object', actual: typeof newUser.created_at }
    ];
    
    checks.forEach(check => {
      if (check.field === 'isActive') {
        if (check.actual === check.expected) {
          console.log(`   ✅ Default value for ${check.field}: ${check.actual}`);
        } else {
          console.log(`   ❌ Wrong default for ${check.field}: expected ${check.expected}, got ${check.actual}`);
        }
      } else {
        if (check.actual === check.expected) {
          console.log(`   ✅ Data type for ${check.field}: ${check.actual}`);
        } else {
          console.log(`   ❌ Wrong data type for ${check.field}: expected ${check.expected}, got ${check.actual}`);
        }
      }
    });
    
    // Clean up test user
    await prisma.user.delete({
      where: { user_id: newUser.user_id }
    });

    console.log('\n🎉 Migration verification completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration verification failed:', error);
    throw error;
  }
}

// Run the verification
if (require.main === module) {
  verifyMigrations()
    .catch((e) => {
      console.error('Verification execution failed:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

module.exports = { verifyMigrations };