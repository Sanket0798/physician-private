const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function testWorkflow() {
  console.log('🧪 Testing RBAC Workflow...'.cyan.bold);
  
  try {
    // Step 1: Check if we have test users
    console.log('\n1️⃣ Checking test users...'.blue.bold);
    
    const abmUser = await prisma.user.findFirst({
      where: { email: 'abm1@medicalsystem.com' },
      include: {
        assigned_zbm: {
          select: { name: true, email: true }
        }
      }
    });
    
    const zbmUser = await prisma.user.findFirst({
      where: { email: 'zbm1@medicalsystem.com' }
    });
    
    const maUser = await prisma.user.findFirst({
      where: { email: 'medical.advisor@medicalsystem.com' }
    });
    
    if (!abmUser || !zbmUser || !maUser) {
      console.log('❌ Missing test users. Run create-test-users.js first'.red);
      return;
    }
    
    console.log(`✅ ABM User: ${abmUser.name} (${abmUser.email})`.green);
    console.log(`✅ ZBM User: ${zbmUser.name} (${zbmUser.email})`.green);
    console.log(`✅ MA User: ${maUser.name} (${maUser.email})`.green);
    
    if (abmUser.assigned_zbm) {
      console.log(`✅ ABM is assigned to ZBM: ${abmUser.assigned_zbm.name}`.green);
    } else {
      console.log('⚠️ ABM is not assigned to any ZBM'.yellow);
    }
    
    // Step 2: Check existing survey forms
    console.log('\n2️⃣ Checking existing survey forms...'.blue.bold);
    
    const surveyForms = await prisma.surveyForm.findMany({
      where: {
        user_id: abmUser.user_id
      },
      include: {
        user: { select: { name: true } },
        physician: { select: { name: true } },
        hospital: { select: { name: true } }
      },
      orderBy: { created_at: 'desc' },
      take: 5
    });
    
    console.log(`📋 Found ${surveyForms.length} survey forms from ABM`.white);
    
    surveyForms.forEach((form, index) => {
      console.log(`   ${index + 1}. Form #${form.form_id} - Status: ${form.status}`.white);
      console.log(`      Physician: ${form.physician.name}`.gray);
      console.log(`      Hospital: ${form.hospital.name}`.gray);
      console.log(`      Created: ${new Date(form.created_at).toLocaleDateString()}`.gray);
    });
    
    // Step 3: Test workflow status progression
    console.log('\n3️⃣ Testing workflow status progression...'.blue.bold);
    
    const statusCounts = {};
    surveyForms.forEach(form => {
      statusCounts[form.status] = (statusCounts[form.status] || 0) + 1;
    });
    
    console.log('📊 Form Status Distribution:'.yellow);
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`   ${status}: ${count} forms`.white);
    });
    
    // Step 4: Check workflow readiness
    console.log('\n4️⃣ Workflow readiness check...'.blue.bold);
    
    const checks = [];
    
    // Check if ABM has ZBM assigned
    if (abmUser.assigned_zbm_id) {
      checks.push('✅ ABM has assigned ZBM');
    } else {
      checks.push('❌ ABM needs ZBM assignment');
    }
    
    // Check if there are forms ready for ZBM review
    const formsForZBM = surveyForms.filter(f => f.status === 'submitted_to_zbm');
    if (formsForZBM.length > 0) {
      checks.push(`✅ ${formsForZBM.length} forms ready for ZBM review`);
    } else {
      checks.push('ℹ️ No forms pending ZBM review');
    }
    
    // Check if there are forms ready for MA review
    const formsForMA = surveyForms.filter(f => f.status === 'zbm_approved');
    if (formsForMA.length > 0) {
      checks.push(`✅ ${formsForMA.length} forms ready for MA review`);
    } else {
      checks.push('ℹ️ No forms pending MA review');
    }
    
    checks.forEach(check => console.log(`   ${check}`.white));
    
    // Step 5: Workflow instructions
    console.log('\n🎯 Testing Instructions:'.cyan.bold);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'.cyan);
    
    console.log('\n📝 To test the complete workflow:'.yellow.bold);
    console.log('1. Login as ABM: abm1@medicalsystem.com / TestUser@123'.white);
    console.log('2. Create and submit a survey form'.white);
    console.log('3. Login as ZBM: zbm1@medicalsystem.com / TestUser@123'.white);
    console.log('4. Review and approve the form in ZBM dashboard'.white);
    console.log('5. Login as MA: medical.advisor@medicalsystem.com / MedicalAdvisor@123'.white);
    console.log('6. Perform final review in Medical Advisor dashboard'.white);
    
    console.log('\n🔗 Dashboard URLs:'.yellow.bold);
    console.log('• ABM Dashboard: http://localhost:3000/salesperson'.white);
    console.log('• ZBM Dashboard: http://localhost:3000/zbm/dashboard'.white);
    console.log('• MA Dashboard: http://localhost:3000/ma/dashboard'.white);
    console.log('• Admin Dashboard: http://localhost:3000/admin/dashboard'.white);
    
    console.log('\n✅ Workflow test setup complete!'.green.bold);
    
  } catch (error) {
    console.error('❌ Workflow test failed:'.red.bold, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
if (require.main === module) {
  testWorkflow()
    .catch((error) => {
      console.error('Test failed:', error);
      process.exit(1);
    });
}

module.exports = { testWorkflow };