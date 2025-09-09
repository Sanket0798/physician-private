const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testDatabaseSchema() {
  console.log('🧪 Testing database schema and sample data...\n');

  try {
    // Test 1: Verify Users table and data
    console.log('1️⃣ Testing Users table...');
    const users = await prisma.user.findMany({
      select: {
        user_id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        created_at: true
      }
    });
    console.log(`   ✅ Found ${users.length} users in database`);
    users.forEach(user => {
      console.log(`   - ${user.name} (${user.email}) - Role: ${user.role}, Active: ${user.isActive}`);
    });

    // Test 2: Verify Physicians table and data
    console.log('\n2️⃣ Testing Physicians table...');
    const physicians = await prisma.physician.findMany({
      select: {
        physician_id: true,
        name: true,
        specialty: true,
        email: true,
        is_custom: true,
        isActive: true,
        creator: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });
    console.log(`   ✅ Found ${physicians.length} physicians in database`);
    physicians.forEach(physician => {
      console.log(`   - ${physician.name} (${physician.specialty}) - Custom: ${physician.is_custom}, Active: ${physician.isActive}, Created by: ${physician.creator.name}`);
    });

    // Test 3: Verify Hospitals table and data
    console.log('\n3️⃣ Testing Hospitals table...');
    const hospitals = await prisma.hospital.findMany({
      select: {
        hospital_id: true,
        name: true,
        city: true,
        state: true,
        is_custom: true,
        isActive: true,
        creator: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });
    console.log(`   ✅ Found ${hospitals.length} hospitals in database`);
    hospitals.forEach(hospital => {
      console.log(`   - ${hospital.name} (${hospital.city}, ${hospital.state}) - Custom: ${hospital.is_custom}, Active: ${hospital.isActive}, Created by: ${hospital.creator.name}`);
    });

    // Test 4: Verify SurveyForms table and data
    console.log('\n4️⃣ Testing SurveyForms table...');
    const surveyForms = await prisma.surveyForm.findMany({
      select: {
        id: true,
        form_id: true,
        status: true,
        no_of_patients_in_month: true,
        no_of_bmt_patients: true,
        percentage_of_patients_getting_inj_cyclosporine: true,
        overall_survival_at_1_year: true,
        user: {
          select: {
            name: true,
            email: true
          }
        },
        physician: {
          select: {
            name: true,
            specialty: true
          }
        },
        hospital: {
          select: {
            name: true,
            city: true
          }
        }
      }
    });
    console.log(`   ✅ Found ${surveyForms.length} survey forms in database`);
    surveyForms.forEach(form => {
      console.log(`   - ${form.form_id} (${form.status}) - ${form.no_of_patients_in_month} patients/month`);
      console.log(`     Created by: ${form.user.name}, Physician: ${form.physician.name}, Hospital: ${form.hospital.name}`);
      console.log(`     Sample data: BMT patients: ${form.no_of_bmt_patients}, Cyclosporine: ${form.percentage_of_patients_getting_inj_cyclosporine}%, 1-year survival: ${form.overall_survival_at_1_year}%`);
    });

    // Test 5: Verify relationships work correctly
    console.log('\n5️⃣ Testing database relationships...');
    
    // Test user -> physicians relationship
    const userWithPhysicians = await prisma.user.findFirst({
      where: { role: 'SuperAdmin' },
      include: {
        created_physicians: {
          select: {
            name: true,
            specialty: true
          }
        }
      }
    });
    console.log(`   ✅ SuperAdmin created ${userWithPhysicians.created_physicians.length} physicians`);

    // Test user -> hospitals relationship
    const userWithHospitals = await prisma.user.findFirst({
      where: { role: 'SuperAdmin' },
      include: {
        created_hospitals: {
          select: {
            name: true,
            city: true
          }
        }
      }
    });
    console.log(`   ✅ SuperAdmin created ${userWithHospitals.created_hospitals.length} hospitals`);

    // Test user -> survey forms relationship
    const userWithSurveys = await prisma.user.findFirst({
      where: { role: 'SalesPerson' },
      include: {
        survey_forms: {
          select: {
            form_id: true,
            status: true
          }
        }
      }
    });
    console.log(`   ✅ SalesPerson created ${userWithSurveys.survey_forms.length} survey forms`);

    // Test 6: Verify data constraints and validation
    console.log('\n6️⃣ Testing data constraints...');
    
    // Test unique email constraint
    try {
      await prisma.user.create({
        data: {
          email: 'admin@medicalsystem.com', // Duplicate email
          name: 'Duplicate Admin',
          password: 'test123',
          role: 'SuperAdmin'
        }
      });
      console.log('   ❌ Unique email constraint failed - duplicate was allowed');
    } catch (error) {
      if (error.code === 'P2002') {
        console.log('   ✅ Unique email constraint working correctly');
      } else {
        console.log('   ⚠️  Unexpected error:', error.message);
      }
    }

    // Test foreign key constraints
    try {
      await prisma.surveyForm.create({
        data: {
          form_id: 'TEST-INVALID',
          user_id: 'invalid-user-id',
          physician_id: 'invalid-physician-id',
          hospital_id: 'invalid-hospital-id'
        }
      });
      console.log('   ❌ Foreign key constraint failed - invalid references were allowed');
    } catch (error) {
      if (error.code === 'P2003') {
        console.log('   ✅ Foreign key constraints working correctly');
      } else {
        console.log('   ⚠️  Unexpected error:', error.message);
      }
    }

    // Test 7: Verify enum values
    console.log('\n7️⃣ Testing enum constraints...');
    try {
      await prisma.user.create({
        data: {
          email: 'invalid-role@test.com',
          name: 'Invalid Role User',
          password: 'test123',
          role: 'InvalidRole' // Invalid enum value
        }
      });
      console.log('   ❌ Enum constraint failed - invalid role was allowed');
    } catch (error) {
      console.log('   ✅ Enum constraint working correctly - invalid role rejected');
    }

    console.log('\n🎉 Database schema test completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Users: ${users.length} (${users.filter(u => u.isActive).length} active)`);
    console.log(`   - Physicians: ${physicians.length} (${physicians.filter(p => p.isActive).length} active)`);
    console.log(`   - Hospitals: ${hospitals.length} (${hospitals.filter(h => h.isActive).length} active)`);
    console.log(`   - Survey Forms: ${surveyForms.length} (${surveyForms.filter(s => s.status === 'submitted').length} submitted)`);

  } catch (error) {
    console.error('❌ Database schema test failed:', error);
    throw error;
  }
}

// Run the test
if (require.main === module) {
  testDatabaseSchema()
    .catch((e) => {
      console.error('Test execution failed:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

module.exports = { testDatabaseSchema };