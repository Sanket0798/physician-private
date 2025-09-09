const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { 
  excelHospitalData, 
  excelPhysicianData, 
  excelSalesTeamData, 
  sampleSurveyPatterns 
} = require('./excel-data-extractor');

const prisma = new PrismaClient();

async function cleanDatabase() {
  console.log('🧹 Cleaning database...');
  
  try {
    // Delete in correct order to avoid foreign key constraints
    await prisma.surveyForm.deleteMany({});
    console.log('✅ Deleted all survey forms');
    
    await prisma.physician.deleteMany({});
    console.log('✅ Deleted all physicians');
    
    await prisma.hospital.deleteMany({});
    console.log('✅ Deleted all hospitals');
    
    await prisma.user.deleteMany({});
    console.log('✅ Deleted all users');
    
    console.log('🎉 Database cleaned successfully!');
  } catch (error) {
    console.error('❌ Error cleaning database:', error);
    throw error;
  }
}

async function createSuperAdmin() {
  console.log('👑 Creating SuperAdmin user...');
  
  try {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const superAdmin = await prisma.user.create({
      data: {
        name: 'System Administrator',
        email: 'admin@medicalsystem.com',
        phone: '+91-98765-00000',
        password: hashedPassword,
        role: 'SuperAdmin',
        isActive: true
      }
    });
    
    console.log('✅ SuperAdmin created:', superAdmin.email);
    return superAdmin;
  } catch (error) {
    console.error('❌ Error creating SuperAdmin:', error);
    throw error;
  }
}

async function createSalesTeam(superAdminId) {
  console.log('👥 Creating sales team...');
  
  try {
    const salesUsers = [];
    
    for (const salesPerson of excelSalesTeamData) {
      const hashedPassword = await bcrypt.hash('sales123', 10);
      
      const user = await prisma.user.create({
        data: {
          name: salesPerson.name,
          email: salesPerson.email,
          phone: salesPerson.phone,
          password: hashedPassword,
          role: 'SalesPerson',
          isActive: true
        }
      });
      
      salesUsers.push(user);
      console.log(`✅ Created sales person: ${user.name} (${salesPerson.territory})`);
    }
    
    return salesUsers;
  } catch (error) {
    console.error('❌ Error creating sales team:', error);
    throw error;
  }
}

async function populateHospitals(creatorId) {
  console.log('🏥 Populating hospitals...');
  
  try {
    const hospitals = [];
    
    for (const hospitalInfo of excelHospitalData) {
      const hospital = await prisma.hospital.create({
        data: {
          name: hospitalInfo.name,
          address: hospitalInfo.address,
          city: hospitalInfo.city,
          state: hospitalInfo.state,
          pincode: hospitalInfo.pincode,
          email: hospitalInfo.email,
          phone: hospitalInfo.phone,
          created_by: creatorId,
          is_custom: false,
          isActive: true
        }
      });
      
      hospitals.push(hospital);
      console.log(`✅ Created hospital: ${hospital.name} (${hospitalInfo.city}, ${hospitalInfo.state})`);
    }
    
    return hospitals;
  } catch (error) {
    console.error('❌ Error populating hospitals:', error);
    throw error;
  }
}

async function populatePhysicians(creatorId) {
  console.log('👨‍⚕️ Populating physicians...');
  
  try {
    const physicians = [];
    
    for (const physicianInfo of excelPhysicianData) {
      const physician = await prisma.physician.create({
        data: {
          name: physicianInfo.name,
          specialty: physicianInfo.specialty,
          email: physicianInfo.email,
          phone: physicianInfo.phone,
          created_by: creatorId,
          is_custom: false,
          isActive: true
        }
      });
      
      physicians.push(physician);
      console.log(`✅ Created physician: ${physician.name} (${physician.specialty}) - ${physicianInfo.experience}`);
    }
    
    return physicians;
  } catch (error) {
    console.error('❌ Error populating physicians:', error);
    throw error;
  }
}

function generateRealisticSurveyData(hospitalType, patientVolume) {
  const pattern = sampleSurveyPatterns.find(p => p.hospitalType === hospitalType) || sampleSurveyPatterns[0];
  
  const basePatients = pattern.avgPatientsPerMonth + Math.floor(Math.random() * 20) - 10;
  const bmtPatients = Math.floor(basePatients * 0.6) + Math.floor(Math.random() * 10);
  const alloPatients = Math.floor(bmtPatients * 0.6);
  const autoPatients = bmtPatients - alloPatients;
  const paedPatients = Math.floor(basePatients * pattern.pediatricRatio);
  
  // Disease distribution
  const amlPatients = Math.floor(basePatients * pattern.diseaseDistribution.aml);
  const allPatients = Math.floor(basePatients * pattern.diseaseDistribution.all);
  const cmlPatients = Math.floor(basePatients * pattern.diseaseDistribution.cml);
  const cllPatients = Math.floor(basePatients * pattern.diseaseDistribution.cll);
  const mmPatients = Math.floor(basePatients * pattern.diseaseDistribution.mm);
  const lymphomaPatients = Math.floor(basePatients * pattern.diseaseDistribution.lymphoma);
  const solidTumorPatients = Math.floor(basePatients * pattern.diseaseDistribution.solidTumor);
  const otherPatients = Math.floor(basePatients * pattern.diseaseDistribution.other);
  
  return {
    no_of_patients_in_month: basePatients,
    no_of_bmt_patients: bmtPatients,
    no_of_allo_patients: alloPatients,
    no_of_auto_patients: autoPatients,
    no_of_paed_patients: paedPatients,
    no_of_aml_patients: amlPatients,
    no_of_all_patients: allPatients,
    no_of_cml_patients: cmlPatients,
    no_of_cll_patients: cllPatients,
    no_of_mm_patients: mmPatients,
    no_of_lymphoma_patients: lymphomaPatients,
    no_of_solid_tumor_patients: solidTumorPatients,
    no_of_other_patients: otherPatients,
    
    // Treatment percentages (realistic ranges)
    percentage_of_patients_getting_inj_cyclosporine: 60 + Math.random() * 30,
    percentage_of_patients_getting_tab_cyclosporine: 40 + Math.random() * 40,
    percentage_of_patients_getting_inj_tacrolimus: 20 + Math.random() * 30,
    percentage_of_patients_getting_tab_tacrolimus: 30 + Math.random() * 40,
    percentage_of_patients_getting_mmf: 70 + Math.random() * 25,
    percentage_of_patients_getting_sirolimus: 10 + Math.random() * 20,
    percentage_of_patients_getting_steroids: 80 + Math.random() * 15,
    percentage_of_patients_getting_azathioprine: 5 + Math.random() * 15,
    percentage_of_patients_getting_methotrexate: 60 + Math.random() * 30,
    percentage_of_patients_getting_other_drugs: 10 + Math.random() * 20,
    
    // Prophylaxis percentages
    percentage_of_patients_on_prophylaxis_antifungal: 85 + Math.random() * 10,
    percentage_of_patients_on_prophylaxis_antibacterial: 75 + Math.random() * 20,
    percentage_of_patients_on_prophylaxis_antiviral: 90 + Math.random() * 8,
    percentage_of_patients_on_prophylaxis_pcp: 95 + Math.random() * 5,
    
    // Monitoring percentages
    percentage_of_patients_monitored_drug_levels: 80 + Math.random() * 15,
    percentage_of_patients_getting_bk_virus_monitoring: 70 + Math.random() * 25,
    percentage_of_patients_getting_cmv_monitoring: 95 + Math.random() * 5,
    percentage_of_patients_getting_ebv_monitoring: 85 + Math.random() * 12,
    
    // GVHD statistics (realistic medical ranges)
    percentage_of_patients_developing_acute_gvhd: 30 + Math.random() * 25,
    percentage_of_patients_developing_chronic_gvhd: 40 + Math.random() * 30,
    percentage_of_patients_with_skin_gvhd: 60 + Math.random() * 25,
    percentage_of_patients_with_git_gvhd: 35 + Math.random() * 20,
    percentage_of_patients_with_liver_gvhd: 25 + Math.random() * 15,
    percentage_of_patients_with_lung_gvhd: 10 + Math.random() * 10,
    percentage_of_patients_with_eye_gvhd: 15 + Math.random() * 12,
    percentage_of_patients_with_oral_gvhd: 45 + Math.random() * 20,
    
    // Treatment response
    percentage_of_patients_responding_to_steroids: 65 + Math.random() * 20,
    percentage_of_patients_requiring_second_line: 25 + Math.random() * 15,
    percentage_of_patients_requiring_third_line: 8 + Math.random() * 10,
    
    // Engraftment data
    average_time_to_engraftment_neutrophil: 12 + Math.random() * 8,
    average_time_to_engraftment_platelet: 18 + Math.random() * 12,
    percentage_of_patients_with_primary_graft_failure: 2 + Math.random() * 5,
    percentage_of_patients_with_secondary_graft_failure: 3 + Math.random() * 4,
    
    // Survival statistics (realistic medical outcomes)
    overall_survival_at_100_days: 75 + Math.random() * 20,
    overall_survival_at_1_year: 65 + Math.random() * 25,
    disease_free_survival_at_100_days: 70 + Math.random() * 20,
    disease_free_survival_at_1_year: 60 + Math.random() * 25,
    transplant_related_mortality_at_100_days: 8 + Math.random() * 12,
    transplant_related_mortality_at_1_year: 15 + Math.random() * 15
  };
}

async function createSampleSurveyForms(users, physicians, hospitals) {
  console.log('📋 Creating realistic sample survey forms...');
  
  try {
    const surveyForms = [];
    
    // Create survey forms for different hospital types
    for (let i = 0; i < 8; i++) {
      const randomUser = users[Math.floor(Math.random() * users.length)];
      const randomPhysician = physicians[Math.floor(Math.random() * physicians.length)];
      const randomHospital = hospitals[Math.floor(Math.random() * hospitals.length)];
      
      // Determine hospital type from Excel data
      const hospitalInfo = excelHospitalData.find(h => h.name === randomHospital.name);
      const hospitalType = hospitalInfo?.type || 'Private';
      
      const surveyData = generateRealisticSurveyData(hospitalType, 'medium');
      
      const surveyForm = await prisma.surveyForm.create({
        data: {
          form_id: `BMT-SURVEY-${Date.now()}-${String(i).padStart(3, '0')}`,
          user_id: randomUser.user_id,
          physician_id: randomPhysician.physician_id,
          hospital_id: randomHospital.hospital_id,
          ...surveyData,
          status: i < 2 ? 'draft' : 'submitted'
        }
      });
      
      surveyForms.push(surveyForm);
      console.log(`✅ Created survey form: ${surveyForm.form_id} (${randomHospital.name})`);
    }
    
    return surveyForms;
  } catch (error) {
    console.error('❌ Error creating sample survey forms:', error);
    throw error;
  }
}

async function main() {
  console.log('🚀 Starting database migration...\n');
  
  try {
    // Step 1: Clean the database
    await cleanDatabase();
    console.log('');
    
    // Step 2: Create SuperAdmin
    const superAdmin = await createSuperAdmin();
    console.log('');
    
    // Step 3: Create sales team
    const salesUsers = await createSalesTeam(superAdmin.user_id);
    console.log('');
    
    // Step 4: Populate hospitals
    const hospitals = await populateHospitals(superAdmin.user_id);
    console.log('');
    
    // Step 5: Populate physicians
    const physicians = await populatePhysicians(superAdmin.user_id);
    console.log('');
    
    // Step 6: Create sample survey forms
    const allUsers = [superAdmin, ...salesUsers];
    await createSampleSurveyForms(allUsers, physicians, hospitals);
    console.log('');
    
    console.log('🎉 Database migration completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Users created: ${allUsers.length} (1 SuperAdmin, ${salesUsers.length} SalesPersons)`);
    console.log(`- Hospitals created: ${hospitals.length}`);
    console.log(`- Physicians created: ${physicians.length}`);
    console.log(`- Sample survey forms created: 3`);
    
    console.log('\n🔐 Login Credentials:');
    console.log('SuperAdmin:');
    console.log(`  Email: ${superAdmin.email}`);
    console.log(`  Password: admin123`);
    console.log('\nSales Team (all have password: sales123):');
    salesUsers.forEach(user => {
      console.log(`  ${user.name}: ${user.email}`);
    });
    
  } catch (error) {
    console.error('💥 Migration failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the migration
main();