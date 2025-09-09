const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Parse user credentials from environment variables
function getUserCredentials(envVarName) {
  const userCreds = process.env[envVarName];
  if (!userCreds) {
    throw new Error(`${envVarName} environment variable is required. Format: email,password`);
  }

  const [email, password] = userCreds.split(',');
  if (!email || !password) {
    throw new Error(`${envVarName} must be in format: email,password`);
  }

  return { email: email.trim(), password: password.trim() };
}

/**
 * Clean all data except users table
 */
async function cleanData() {
  console.log('🧹 Cleaning existing data (preserving users)...');

  // Delete in order to respect foreign key constraints
  await prisma.surveyForm.deleteMany({});
  await prisma.physician.deleteMany({});
  await prisma.hospital.deleteMany({});

  console.log('✅ Cleaned all data except users');
}

/**
 * Create comprehensive test data covering all scenarios
 */
async function seedData() {
  console.log('🌱 Starting comprehensive database seeding...');

  // Get user credentials from environment variables
  const { email: adminEmail, password: adminPassword } = getUserCredentials('ADMIN_CREDS');
  const { email: sales1Email, password: sales1Password } = getUserCredentials('SALES1_CREDS');
  const { email: sales2Email, password: sales2Password } = getUserCredentials('SALES2_CREDS');
  const { email: pendingEmail, password: pendingPassword } = getUserCredentials('PENDING_CREDS');

  // Get existing users or create them
  let superAdmin = await prisma.user.findUnique({
    where: { email: adminEmail }
  });

  let salesPerson = await prisma.user.findUnique({
    where: { email: sales1Email }
  });

  let salesPerson2 = await prisma.user.findUnique({
    where: { email: sales2Email }
  });

  // Create users if they don't exist
  if (!superAdmin) {
    superAdmin = await prisma.user.create({
      data: {
        email: adminEmail,
        phone: '+1234567890',
        name: 'System Administrator',
        password: await bcrypt.hash(adminPassword, 10),
        role: 'SuperAdmin',
        isActive: true,
      },
    });
    console.log('✅ Created SuperAdmin user:', superAdmin.email);
  }

  if (!salesPerson) {
    salesPerson = await prisma.user.create({
      data: {
        email: sales1Email,
        phone: '+1234567891',
        name: 'Sales Representative 1',
        password: await bcrypt.hash(sales1Password, 10),
        role: 'SalesPerson',
        isActive: true,
      },
    });
    console.log('✅ Created SalesPerson 1:', salesPerson.email);
  }

  if (!salesPerson2) {
    salesPerson2 = await prisma.user.create({
      data: {
        email: sales2Email,
        phone: '+1234567899',
        name: 'Sales Representative 2',
        password: await bcrypt.hash(sales2Password, 10),
        role: 'SalesPerson',
        isActive: true,
      },
    });
    console.log('✅ Created SalesPerson 2:', salesPerson2.email);
  }

  // Create pending user for approval testing
  let pendingUser = await prisma.user.findUnique({
    where: { email: pendingEmail }
  });

  if (!pendingUser) {
    pendingUser = await prisma.user.create({
      data: {
        email: pendingEmail,
        phone: '+1234567896',
        name: 'Pending Sales User',
        password: await bcrypt.hash(pendingPassword, 10),
        role: 'SalesPerson',
        isActive: false, // Pending approval
      },
    });
    console.log('✅ Created pending user:', pendingUser.email);
  }

  // === PHYSICIANS SCENARIOS ===

  // 1. Approved physician created by SuperAdmin
  // const approvedPhysician1 = await prisma.physician.create({
  //   data: {
  //     name: 'Dr. John Smith',
  //     specialty: 'Hematology',
  //     email: 'john.smith@hospital.com',
  //     phone: '+1234567892',
  //     created_by: superAdmin.user_id,
  //     is_custom: false,
  //     isActive: true,
  //   },
  // });

  // // 2. Approved physician created by SuperAdmin
  // const approvedPhysician2 = await prisma.physician.create({
  //   data: {
  //     name: 'Dr. Sarah Johnson',
  //     specialty: 'Oncology',
  //     email: 'sarah.johnson@hospital.com',
  //     phone: '+1234567893',
  //     created_by: superAdmin.user_id,
  //     is_custom: false,
  //     isActive: true,
  //   },
  // });

  // // 3. Approved physician created by SalesPerson (custom)
  // const approvedCustomPhysician = await prisma.physician.create({
  //   data: {
  //     name: 'Dr. Michael Brown',
  //     specialty: 'Cardiology',
  //     email: 'michael.brown@clinic.com',
  //     phone: '+1234567894',
  //     created_by: salesPerson.user_id,
  //     is_custom: true,
  //     isActive: true, // Approved by SuperAdmin
  //   },
  // });

  // // 4. Unapproved physician created by SalesPerson (pending)
  // const unapprovedPhysician = await prisma.physician.create({
  //   data: {
  //     name: 'Dr. Emily Davis',
  //     specialty: 'Neurology',
  //     email: 'emily.davis@neuro.com',
  //     phone: '+1234567895',
  //     created_by: salesPerson.user_id,
  //     is_custom: true,
  //     isActive: false, // Pending approval
  //   },
  // });

  // // 5. Another unapproved physician by different SalesPerson
  // const unapprovedPhysician2 = await prisma.physician.create({
  //   data: {
  //     name: 'Dr. Robert Wilson',
  //     specialty: 'Dermatology',
  //     email: 'robert.wilson@skin.com',
  //     phone: '+1234567896',
  //     created_by: salesPerson2.user_id,
  //     is_custom: true,
  //     isActive: false, // Pending approval
  //   },
  // });

  // console.log('✅ Created physicians (approved & unapproved)');

  // // === HOSPITALS SCENARIOS ===

  // // 1. Approved hospital created by SuperAdmin
  // const approvedHospital1 = await prisma.hospital.create({
  //   data: {
  //     name: 'City General Hospital',
  //     address: '123 Main Street',
  //     city: 'New York',
  //     state: 'NY',
  //     pincode: '10001',
  //     email: 'info@citygeneral.com',
  //     phone: '+1234567897',
  //     created_by: superAdmin.user_id,
  //     is_custom: false,
  //     isActive: true,
  //   },
  // });

  // // 2. Approved hospital created by SuperAdmin
  // const approvedHospital2 = await prisma.hospital.create({
  //   data: {
  //     name: 'Metropolitan Medical Center',
  //     address: '456 Oak Avenue',
  //     city: 'Los Angeles',
  //     state: 'CA',
  //     pincode: '90001',
  //     email: 'contact@metromedical.com',
  //     phone: '+1234567898',
  //     created_by: superAdmin.user_id,
  //     is_custom: false,
  //     isActive: true,
  //   },
  // });

  // // 3. Third approved hospital for survey form scenarios
  // const approvedHospital3 = await prisma.hospital.create({
  //   data: {
  //     name: 'Regional Health Center',
  //     address: '789 Pine Road',
  //     city: 'Chicago',
  //     state: 'IL',
  //     pincode: '60601',
  //     email: 'info@regionalhealth.com',
  //     phone: '+1234567899',
  //     created_by: superAdmin.user_id,
  //     is_custom: false,
  //     isActive: true,
  //   },
  // });

  // // 4. Approved custom hospital created by SalesPerson
  // const approvedCustomHospital = await prisma.hospital.create({
  //   data: {
  //     name: 'Community Care Hospital',
  //     address: '321 Community Blvd',
  //     city: 'Houston',
  //     state: 'TX',
  //     pincode: '77001',
  //     email: 'info@communitycare.com',
  //     phone: '+1234567900',
  //     created_by: salesPerson.user_id,
  //     is_custom: true,
  //     isActive: true, // Approved by SuperAdmin
  //   },
  // });

  // // 5. Unapproved hospital created by SalesPerson
  // const unapprovedHospital = await prisma.hospital.create({
  //   data: {
  //     name: 'Pending Medical Facility',
  //     address: '555 Pending Street',
  //     city: 'Phoenix',
  //     state: 'AZ',
  //     pincode: '85001',
  //     email: 'info@pendingmedical.com',
  //     phone: '+1234567901',
  //     created_by: salesPerson.user_id,
  //     is_custom: true,
  //     isActive: false, // Pending approval
  //   },
  // });

  // // 6. Another unapproved hospital by different SalesPerson
  // const unapprovedHospital2 = await prisma.hospital.create({
  //   data: {
  //     name: 'Future Health Center',
  //     address: '777 Future Ave',
  //     city: 'Miami',
  //     state: 'FL',
  //     pincode: '33101',
  //     email: 'info@futurehealth.com',
  //     phone: '+1234567902',
  //     created_by: salesPerson2.user_id,
  //     is_custom: true,
  //     isActive: false, // Pending approval
  //   },
  // });

  // console.log('✅ Created hospitals (approved & unapproved)');

  // // === SURVEY FORMS SCENARIOS ===

  // // 1. Multi-hospital survey form (form_id: 1 with 2 hospital rows)
  // const multiHospitalFormId = 1; // Simple integer form_id

  // // First hospital data for form_id: 1
  // const submittedForm1 = await prisma.surveyForm.create({
  //   data: {
  //     form_id: multiHospitalFormId, // Same form_id for both hospitals
  //     user_id: salesPerson.user_id,
  //     physician_id: approvedPhysician1.physician_id,
  //     hospital_id: approvedHospital1.hospital_id, // City General Hospital

  //     // Comprehensive data for Hospital 1
  //     no_of_patients_in_month: 25,
  //     no_of_bmt_patients: 15,

  //     // Source of funds
  //     sof_oop_without_insurance: 5,
  //     sof_oop_with_insurance: 8,
  //     sof_cghs: 3,
  //     sof_esi: 2,
  //     sof_railways: 1,
  //     sof_echs: 2,
  //     sof_psus: 1,
  //     sof_state_government: 2,
  //     sof_defence: 1,

  //     // Patient distribution percentages
  //     pd_all_patients_percentage: 20,
  //     pd_other_hemat_malignancies_percentage: 15,
  //     pd_nhl_patients_percentage: 25,
  //     pd_glioblastomas_percentage: 5,
  //     pd_mm_patients_percentage: 20,
  //     pd_other_solid_tumours_percentage: 15,

  //     // ALL patients distribution
  //     all_patients_newly_diagnosed_percentage: 60,
  //     all_patients_relapsed_percentage: 20,
  //     all_patients_refractory_percentage: 10,
  //     all_patients_2nd_opinion_percentage: 5,
  //     all_patients_maintence_percentage: 5,

  //     // NHL patients distribution
  //     nhl_patients_newly_diagnosed_percentage: 50,
  //     nhl_patients_relapsed_percentage: 25,
  //     nhl_patients_refractory_percentage: 15,
  //     nhl_patients_2nd_opinion_percentage: 5,
  //     nhl_patients_maintenance_percentage: 5,

  //     // MM patients distribution
  //     mm_patients_newly_diagnosed_percentage: 45,
  //     mm_patients_relapsed_percentage: 30,
  //     mm_patients_refractory_percentage: 15,
  //     mm_patients_2nd_opinion_percentage: 5,
  //     mm_patients_maintenance_percentage: 5,

  //     // Other hemat malignancies distribution
  //     other_hemat_malignancies_newly_diagnosed_percentage: 55,
  //     other_hemat_malignancies_relapsed_percentage: 25,
  //     other_hemat_malignancies_refractory_percentage: 12,
  //     other_hemat_malignancies_2nd_opinion_percentage: 5,
  //     other_hemat_malignancies_maintenance_percentage: 3,

  //     // Glioblastomas distribution
  //     glioblastomas_newly_diagnosed_percentage: 70,
  //     glioblastomas_relapsed_percentage: 20,
  //     glioblastomas_refractory_percentage: 8,
  //     glioblastomas_2nd_opinion_percentage: 2,
  //     glioblastomas_maintenance_percentage: 0,

  //     // Other solid tumours distribution
  //     other_solid_tumours_newly_diagnosed_percentage: 65,
  //     other_solid_tumours_relapsed_percentage: 22,
  //     other_solid_tumours_refractory_percentage: 10,
  //     other_solid_tumours_2nd_opinion_percentage: 3,
  //     other_solid_tumours_maintenance_percentage: 0,

  //     // Age distribution
  //     age_distribution_all_patients_below_15: 8,
  //     age_distribution_all_patients_above_15: 17,
  //     age_distribution_nhl_patients_below_15: 2,
  //     age_distribution_nhl_patients_above_15: 6,

  //     status: 'submitted',
  //     additional_insight: 'City General Hospital data - Part of multi-hospital survey showing comprehensive patient distribution.',
  //   },
  // });

  // // Second hospital data for the SAME form_id: 1
  // const submittedForm1Hospital2 = await prisma.surveyForm.create({
  //   data: {
  //     form_id: multiHospitalFormId, // Same form_id as above
  //     user_id: salesPerson.user_id,
  //     physician_id: approvedPhysician2.physician_id,
  //     hospital_id: approvedHospital2.hospital_id, // Metropolitan Medical Center

  //     // Different data set for Hospital 2
  //     no_of_patients_in_month: 32,
  //     no_of_bmt_patients: 20,

  //     // Source of funds (different distribution)
  //     sof_oop_without_insurance: 8,
  //     sof_oop_with_insurance: 12,
  //     sof_cghs: 4,
  //     sof_esi: 3,
  //     sof_railways: 2,
  //     sof_echs: 1,
  //     sof_psus: 1,
  //     sof_state_government: 1,
  //     sof_defence: 0,

  //     // Patient distribution
  //     pd_all_patients_percentage: 30,
  //     pd_other_hemat_malignancies_percentage: 20,
  //     pd_nhl_patients_percentage: 20,
  //     pd_glioblastomas_percentage: 10,
  //     pd_mm_patients_percentage: 15,
  //     pd_other_solid_tumours_percentage: 5,

  //     // ALL patients distribution
  //     all_patients_newly_diagnosed_percentage: 55,
  //     all_patients_relapsed_percentage: 25,
  //     all_patients_refractory_percentage: 12,
  //     all_patients_2nd_opinion_percentage: 5,
  //     all_patients_maintence_percentage: 3,

  //     // NHL patients distribution
  //     nhl_patients_newly_diagnosed_percentage: 48,
  //     nhl_patients_relapsed_percentage: 28,
  //     nhl_patients_refractory_percentage: 16,
  //     nhl_patients_2nd_opinion_percentage: 5,
  //     nhl_patients_maintenance_percentage: 3,

  //     // MM patients distribution
  //     mm_patients_newly_diagnosed_percentage: 42,
  //     mm_patients_relapsed_percentage: 32,
  //     mm_patients_refractory_percentage: 18,
  //     mm_patients_2nd_opinion_percentage: 5,
  //     mm_patients_maintenance_percentage: 3,

  //     // Other hemat malignancies distribution
  //     other_hemat_malignancies_newly_diagnosed_percentage: 50,
  //     other_hemat_malignancies_relapsed_percentage: 30,
  //     other_hemat_malignancies_refractory_percentage: 15,
  //     other_hemat_malignancies_2nd_opinion_percentage: 3,
  //     other_hemat_malignancies_maintenance_percentage: 2,

  //     // Glioblastomas distribution
  //     glioblastomas_newly_diagnosed_percentage: 75,
  //     glioblastomas_relapsed_percentage: 18,
  //     glioblastomas_refractory_percentage: 5,
  //     glioblastomas_2nd_opinion_percentage: 2,
  //     glioblastomas_maintenance_percentage: 0,

  //     // Other solid tumours distribution
  //     other_solid_tumours_newly_diagnosed_percentage: 68,
  //     other_solid_tumours_relapsed_percentage: 20,
  //     other_solid_tumours_refractory_percentage: 8,
  //     other_solid_tumours_2nd_opinion_percentage: 3,
  //     other_solid_tumours_maintenance_percentage: 1,

  //     // Age distribution
  //     age_distribution_all_patients_below_15: 12,
  //     age_distribution_all_patients_above_15: 20,
  //     age_distribution_nhl_patients_below_15: 3,
  //     age_distribution_nhl_patients_above_15: 5,

  //     status: 'submitted',
  //     additional_insight: 'Metropolitan Medical Center data - Part of multi-hospital survey showing higher pediatric patient volume.',
  //   },
  // });

  // // 2. Single hospital submitted form (form_id: 2)
  // const submittedForm2 = await prisma.surveyForm.create({
  //   data: {
  //     form_id: 2,
  //     user_id: salesPerson2.user_id,
  //     physician_id: approvedPhysician2.physician_id,
  //     hospital_id: approvedHospital3.hospital_id,

  //     // Different data set
  //     no_of_patients_in_month: 18,
  //     no_of_bmt_patients: 12,

  //     // Basic data
  //     pd_all_patients_percentage: 30,
  //     pd_mm_patients_percentage: 25,
  //     pd_nhl_patients_percentage: 25,
  //     pd_other_hemat_malignancies_percentage: 20,

  //     // Age distribution
  //     age_distribution_all_patients_below_15: 12,
  //     age_distribution_all_patients_above_15: 20,
  //     age_distribution_nhl_patients_below_15: 3,
  //     age_distribution_nhl_patients_above_15: 5,

  //     status: 'submitted',
  //     additional_insight: 'Single hospital survey from Regional Health Center.',
  //   },
  // });

  // // 3. Draft form (form_id: 3)
  // const draftForm1 = await prisma.surveyForm.create({
  //   data: {
  //     form_id: 3,
  //     user_id: salesPerson.user_id,
  //     physician_id: approvedCustomPhysician.physician_id,
  //     hospital_id: approvedHospital3.hospital_id,

  //     // Partial data (draft state)
  //     no_of_patients_in_month: 18,
  //     no_of_bmt_patients: 12,

  //     // Basic distribution only
  //     pd_all_patients_percentage: 30,
  //     pd_mm_patients_percentage: 25,
  //     pd_nhl_patients_percentage: 25,
  //     pd_other_hemat_malignancies_percentage: 20,

  //     status: 'draft',
  //     additional_insight: 'Work in progress - Regional Health Center preliminary data.',
  //   },
  // });

  // // 4. Another draft form (form_id: 4)
  // const draftForm2 = await prisma.surveyForm.create({
  //   data: {
  //     form_id: 4,
  //     user_id: salesPerson2.user_id,
  //     physician_id: approvedPhysician1.physician_id,
  //     hospital_id: approvedCustomHospital.hospital_id,

  //     // Minimal data (early draft)
  //     no_of_patients_in_month: 22,
  //     no_of_bmt_patients: 8,

  //     // Very basic data
  //     pd_all_patients_percentage: 40,
  //     pd_nhl_patients_percentage: 35,
  //     pd_mm_patients_percentage: 25,

  //     status: 'draft',
  //     additional_insight: 'Initial data collection from Community Care Hospital.',
  //   },
  // });

  // // 5. Third draft form (form_id: 5)
  // const draftForm3 = await prisma.surveyForm.create({
  //   data: {
  //     form_id: 5,
  //     user_id: salesPerson.user_id,
  //     physician_id: approvedPhysician2.physician_id,
  //     hospital_id: approvedHospital1.hospital_id, // Using hospital 1 again for variety

  //     // Different partial data
  //     no_of_patients_in_month: 15,
  //     no_of_bmt_patients: 10,

  //     // Source of funds partial
  //     sof_oop_without_insurance: 3,
  //     sof_oop_with_insurance: 5,
  //     sof_cghs: 2,

  //     // Basic patient distribution
  //     pd_all_patients_percentage: 35,
  //     pd_other_hemat_malignancies_percentage: 30,
  //     pd_nhl_patients_percentage: 20,
  //     pd_mm_patients_percentage: 15,

  //     status: 'draft',
  //     additional_insight: 'Follow-up survey for City General Hospital - different department.',
  //   },
  // });

  // console.log('✅ Created survey forms:');
  // console.log(`   - Multi-hospital form: form_id ${multiHospitalFormId} (2 rows: ${submittedForm1.id}, ${submittedForm1Hospital2.id})`);
  // console.log(`   - Single hospital forms: form_id 2, 3, 4, 5`);

  console.log('\n🎉 Comprehensive database seeding completed successfully!');
  console.log('\n📊 Data Summary:');
  console.log('👥 Users: 4 (1 SuperAdmin, 2 Active SalesPersons, 1 Pending)');
  // console.log('👨‍⚕️ Physicians: 5 (3 Approved, 2 Unapproved)');
  // console.log('🏥 Hospitals: 6 (4 Approved, 2 Unapproved)');
  // console.log('📋 Survey Forms: 6 rows total (1 multi-hospital form with 2 rows + 1 single submitted + 3 drafts)');
  console.log('\n📋 Test Accounts:');
  console.log(`SuperAdmin: ${adminEmail} / [from ADMIN_CREDS env var]`);
  console.log(`SalesPerson 1: ${sales1Email} / [from SALES1_CREDS env var]`);
  console.log(`SalesPerson 2: ${sales2Email} / [from SALES2_CREDS env var]`);
  console.log(`Pending User: ${pendingEmail} / [from PENDING_CREDS env var] (requires approval)`);
}

async function main() {
  try {
    await cleanData();
    await seedData();
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });