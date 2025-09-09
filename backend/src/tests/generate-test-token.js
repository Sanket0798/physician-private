const prisma = require('../config/database');
const { generateToken } = require('../utils/jwtUtils');

/**
 * Generate JWT tokens for testing API endpoints
 */
async function generateTestTokens() {
  console.log('🔑 Generating JWT tokens for API testing...\n');

  try {
    // Get SuperAdmin user
    const superAdmin = await prisma.user.findFirst({
      where: { role: 'SuperAdmin', isActive: true }
    });

    let superAdminToken = null;
    if (superAdmin) {
      superAdminToken = generateToken({
        user_id: superAdmin.user_id,
        email: superAdmin.email,
        role: superAdmin.role
      });

      console.log('🔐 SuperAdmin Token:');
      console.log(`User: ${superAdmin.name} (${superAdmin.email})`);
      console.log(`Token: ${superAdminToken}\n`);
    }

    // Get SalesPerson user
    const salesPerson = await prisma.user.findFirst({
      where: { role: 'SalesPerson', isActive: true }
    });

    let salesPersonToken = null;
    if (salesPerson) {
      salesPersonToken = generateToken({
        user_id: salesPerson.user_id,
        email: salesPerson.email,
        role: salesPerson.role
      });

      console.log('🔐 SalesPerson Token:');
      console.log(`User: ${salesPerson.name} (${salesPerson.email})`);
      console.log(`Token: ${salesPersonToken}\n`);
    }

    // Get active physician and hospital IDs for testing
    const physician = await prisma.physician.findFirst({
      where: { isActive: true }
    });

    const hospital = await prisma.hospital.findFirst({
      where: { isActive: true }
    });

    if (physician && hospital) {
      console.log('📋 Test Data IDs:');
      console.log(`Physician ID: ${physician.physician_id} (${physician.name})`);
      console.log(`Hospital ID: ${hospital.hospital_id} (${hospital.name})\n`);

      console.log('🧪 Example cURL Commands:');
      console.log('\n1. Create Survey Form (SalesPerson):');
      console.log(`curl -X POST "http://localhost:3000/api/surveyForms/create" \\`);
      console.log(`  -H "Content-Type: application/json" \\`);
      console.log(`  -H "Authorization: Bearer ${salesPersonToken}" \\`);
      console.log(`  -d '{`);
      console.log(`    "form_id": "TEST_SURVEY_001",`);
      console.log(`    "physician_id": "${physician.physician_id}",`);
      console.log(`    "hospital_id": "${hospital.hospital_id}",`);
      console.log(`    "no_of_patients_in_month": 50,`);
      console.log(`    "no_of_bmt_patients": 25,`);
      console.log(`    "percentage_of_patients_getting_inj_cyclosporine": 60.5,`);
      console.log(`    "overall_survival_at_100_days": 85.0,`);
      console.log(`    "status": "draft"`);
      console.log(`  }'`);

      console.log('\n2. Get All Survey Forms (SalesPerson):');
      console.log(`curl -X GET "http://localhost:3000/api/surveyForms/all" \\`);
      console.log(`  -H "Authorization: Bearer ${salesPersonToken}"`);

      console.log('\n3. Get All Survey Forms (SuperAdmin):');
      console.log(`curl -X GET "http://localhost:3000/api/surveyForms/all" \\`);
      console.log(`  -H "Authorization: Bearer ${superAdminToken}"`);
    }

  } catch (error) {
    console.error('❌ Error generating tokens:', error);
  }
}

// Run the script if this file is executed directly
if (require.main === module) {
  generateTestTokens()
    .then(() => {
      console.log('\n✅ Token generation completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Token generation failed:', error);
      process.exit(1);
    });
}

module.exports = { generateTestTokens };