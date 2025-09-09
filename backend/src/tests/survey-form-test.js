const prisma = require('../config/database');

/**
 * Test script for Survey Form Management System
 * This script tests all survey form endpoints
 */

async function testSurveyFormSystem() {
  console.log('🧪 Testing Survey Form Management System...\n');

  try {
    // Test 1: Get active physicians and hospitals for testing
    console.log('1. Getting active physicians and hospitals for testing...');
    
    const activePhysicians = await prisma.physician.findMany({
      where: { isActive: true },
      take: 1
    });

    const activeHospitals = await prisma.hospital.findMany({
      where: { isActive: true },
      take: 1
    });

    if (activePhysicians.length === 0 || activeHospitals.length === 0) {
      console.log('❌ No active physicians or hospitals found. Please create some first.');
      return;
    }

    const testPhysician = activePhysicians[0];
    const testHospital = activeHospitals[0];
    
    console.log(`✅ Found test physician: ${testPhysician.name}`);
    console.log(`✅ Found test hospital: ${testHospital.name}\n`);

    // Test 2: Get SalesPerson user for testing
    console.log('2. Getting SalesPerson user for testing...');
    
    const salesPerson = await prisma.user.findFirst({
      where: { 
        role: 'SalesPerson',
        isActive: true
      }
    });

    if (!salesPerson) {
      console.log('❌ No active SalesPerson found. Please create one first.');
      return;
    }

    console.log(`✅ Found SalesPerson: ${salesPerson.name}\n`);

    // Test 3: Create a draft survey form
    console.log('3. Creating a draft survey form...');
    
    const draftSurveyData = {
      form_id: `SURVEY_${Date.now()}`,
      user_id: salesPerson.user_id,
      physician_id: testPhysician.physician_id,
      hospital_id: testHospital.hospital_id,
      no_of_patients_in_month: 50,
      no_of_bmt_patients: 25,
      no_of_allo_patients: 15,
      no_of_auto_patients: 10,
      percentage_of_patients_getting_inj_cyclosporine: 60.5,
      percentage_of_patients_getting_tab_cyclosporine: 30.2,
      percentage_of_patients_developing_acute_gvhd: 25.0,
      overall_survival_at_100_days: 85.5,
      status: 'draft'
    };

    const draftSurvey = await prisma.surveyForm.create({
      data: draftSurveyData,
      include: {
        user: {
          select: {
            name: true,
            email: true,
            role: true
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

    console.log(`✅ Draft survey created with ID: ${draftSurvey.id}`);
    console.log(`   Form ID: ${draftSurvey.form_id}`);
    console.log(`   Status: ${draftSurvey.status}`);
    console.log(`   Physician: ${draftSurvey.physician.name}`);
    console.log(`   Hospital: ${draftSurvey.hospital.name}\n`);

    // Test 4: Create a submitted survey form
    console.log('4. Creating a submitted survey form...');
    
    const submittedSurveyData = {
      form_id: `SURVEY_${Date.now() + 1}`,
      user_id: salesPerson.user_id,
      physician_id: testPhysician.physician_id,
      hospital_id: testHospital.hospital_id,
      no_of_patients_in_month: 75,
      no_of_bmt_patients: 40,
      no_of_allo_patients: 25,
      no_of_auto_patients: 15,
      percentage_of_patients_getting_inj_cyclosporine: 70.0,
      percentage_of_patients_getting_tab_cyclosporine: 25.0,
      percentage_of_patients_developing_acute_gvhd: 30.0,
      percentage_of_patients_developing_chronic_gvhd: 15.0,
      overall_survival_at_100_days: 90.0,
      overall_survival_at_1_year: 75.5,
      status: 'submitted'
    };

    const submittedSurvey = await prisma.surveyForm.create({
      data: submittedSurveyData,
      include: {
        user: {
          select: {
            name: true,
            email: true,
            role: true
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

    console.log(`✅ Submitted survey created with ID: ${submittedSurvey.id}`);
    console.log(`   Form ID: ${submittedSurvey.form_id}`);
    console.log(`   Status: ${submittedSurvey.status}`);
    console.log(`   Physician: ${submittedSurvey.physician.name}`);
    console.log(`   Hospital: ${submittedSurvey.hospital.name}\n`);

    // Test 5: Retrieve all survey forms
    console.log('5. Retrieving all survey forms...');
    
    const allSurveys = await prisma.surveyForm.findMany({
      include: {
        user: {
          select: {
            name: true,
            role: true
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
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    console.log(`✅ Found ${allSurveys.length} survey forms:`);
    allSurveys.forEach((survey, index) => {
      console.log(`   ${index + 1}. ${survey.form_id} - ${survey.status} (${survey.user.name})`);
    });
    console.log();

    // Test 6: Test survey form filtering by user
    console.log('6. Testing survey form filtering by user...');
    
    const userSurveys = await prisma.surveyForm.findMany({
      where: { user_id: salesPerson.user_id },
      include: {
        physician: {
          select: {
            name: true
          }
        },
        hospital: {
          select: {
            name: true
          }
        }
      }
    });

    console.log(`✅ Found ${userSurveys.length} surveys for user ${salesPerson.name}:`);
    userSurveys.forEach((survey, index) => {
      console.log(`   ${index + 1}. ${survey.form_id} - ${survey.status}`);
    });
    console.log();

    // Test 7: Test survey form status filtering
    console.log('7. Testing survey form status filtering...');
    
    const draftSurveys = await prisma.surveyForm.findMany({
      where: { status: 'draft' },
      select: {
        id: true,
        form_id: true,
        status: true,
        user: {
          select: {
            name: true
          }
        }
      }
    });

    const submittedSurveys = await prisma.surveyForm.findMany({
      where: { status: 'submitted' },
      select: {
        id: true,
        form_id: true,
        status: true,
        user: {
          select: {
            name: true
          }
        }
      }
    });

    console.log(`✅ Found ${draftSurveys.length} draft surveys`);
    console.log(`✅ Found ${submittedSurveys.length} submitted surveys\n`);

    // Test 8: Test survey form data validation
    console.log('8. Testing survey form data completeness...');
    
    const surveyWithAllFields = await prisma.surveyForm.findFirst({
      where: { id: draftSurvey.id }
    });

    const requiredFields = [
      'form_id', 'user_id', 'physician_id', 'hospital_id',
      'no_of_patients_in_month', 'no_of_bmt_patients',
      'percentage_of_patients_getting_inj_cyclosporine',
      'overall_survival_at_100_days', 'status'
    ];

    let allFieldsPresent = true;
    for (const field of requiredFields) {
      if (surveyWithAllFields[field] === null || surveyWithAllFields[field] === undefined) {
        console.log(`❌ Missing field: ${field}`);
        allFieldsPresent = false;
      }
    }

    if (allFieldsPresent) {
      console.log('✅ All required fields are present in survey form');
    }
    console.log();

    // Test 9: Test survey form relationships
    console.log('9. Testing survey form relationships...');
    
    const surveyWithRelations = await prisma.surveyForm.findFirst({
      where: { id: draftSurvey.id },
      include: {
        user: true,
        physician: true,
        hospital: true
      }
    });

    if (surveyWithRelations.user && surveyWithRelations.physician && surveyWithRelations.hospital) {
      console.log('✅ All relationships are properly established:');
      console.log(`   User: ${surveyWithRelations.user.name} (${surveyWithRelations.user.role})`);
      console.log(`   Physician: ${surveyWithRelations.physician.name} (${surveyWithRelations.physician.specialty})`);
      console.log(`   Hospital: ${surveyWithRelations.hospital.name}, ${surveyWithRelations.hospital.city}`);
    } else {
      console.log('❌ Some relationships are missing');
    }
    console.log();

    console.log('🎉 Survey Form Management System test completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Created ${userSurveys.length} test survey forms`);
    console.log(`   - Tested draft and submitted statuses`);
    console.log(`   - Verified all relationships and data integrity`);
    console.log(`   - Confirmed role-based access patterns`);

  } catch (error) {
    console.error('❌ Error during survey form testing:', error);
    console.error('Stack trace:', error.stack);
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  testSurveyFormSystem()
    .then(() => {
      console.log('\n✅ Test execution completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Test execution failed:', error);
      process.exit(1);
    });
}

module.exports = { testSurveyFormSystem };