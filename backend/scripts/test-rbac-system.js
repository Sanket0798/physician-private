const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function testRBACSystem() {
  console.log('🧪 Testing Enhanced RBAC System...'.cyan.bold);
  
  try {
    // Test 1: Check all roles exist
    console.log('\n1️⃣ Testing Role Structure...'.blue.bold);
    
    const users = await prisma.user.findMany({
      select: {
        user_id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        assigned_zbm_id: true,
        assigned_zbm: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        role: 'asc'
      }
    });
    
    const roleCount = {};
    users.forEach(user => {
      roleCount[user.role] = (roleCount[user.role] || 0) + 1;
    });
    
    console.log('📊 User Role Distribution:'.yellow);
    Object.entries(roleCount).forEach(([role, count]) => {
      console.log(`   ${role}: ${count} users`.white);
    });
    
    // Test 2: Check ZBM assignments
    console.log('\n2️⃣ Testing ZBM Assignments...'.blue.bold);
    
    const abmUsers = users.filter(u => u.role === 'SalesPerson');
    const assignedABMs = abmUsers.filter(u => u.assigned_zbm_id);
    const unassignedABMs = abmUsers.filter(u => !u.assigned_zbm_id);
    
    console.log(`📋 ABM Assignment Status:`.yellow);
    console.log(`   Total ABMs: ${abmUsers.length}`.white);
    console.log(`   Assigned ABMs: ${assignedABMs.length}`.green);
    console.log(`   Unassigned ABMs: ${unassignedABMs.length}`.red);
    
    if (assignedABMs.length > 0) {
      console.log('\n   Assignments:'.yellow);
      assignedABMs.forEach(abm => {
        console.log(`   • ${abm.name} → ${abm.assigned_zbm?.name}`.white);
      });
    }
    
    // Test 3: Check survey forms and workflow
    console.log('\n3️⃣ Testing Survey Form Workflow...'.blue.bold);
    
    const surveyForms = await prisma.surveyForm.findMany({
      select: {
        id: true,
        form_id: true,
        status: true,
        user: {
          select: {
            name: true,
            role: true
          }
        },
        zbm_reviewed_by: true,
        zbm_reviewed_at: true,
        ma_reviewed_by: true,
        ma_reviewed_at: true,
        created_at: true
      },
      orderBy: {
        created_at: 'desc'
      },
      take: 10
    });
    
    console.log(`📋 Survey Forms Status:`.yellow);
    console.log(`   Total Forms: ${surveyForms.length}`.white);
    
    const statusCount = {};
    surveyForms.forEach(form => {
      statusCount[form.status] = (statusCount[form.status] || 0) + 1;
    });
    
    Object.entries(statusCount).forEach(([status, count]) => {
      console.log(`   ${status}: ${count} forms`.white);
    });
    
    // Test 4: Check database schema
    console.log('\n4️⃣ Testing Database Schema...'.blue.bold);
    
    try {
      // Check if new columns exist
      const sampleForm = await prisma.surveyForm.findFirst({
        select: {
          zbm_reviewed_by: true,
          zbm_reviewed_at: true,
          zbm_comments: true,
          ma_reviewed_by: true,
          ma_reviewed_at: true,
          ma_comments: true
        }
      });
      
      console.log('✅ Workflow columns exist in survey_forms table'.green);
      
      const sampleUser = await prisma.user.findFirst({
        select: {
          assigned_zbm_id: true
        }
      });
      
      console.log('✅ ZBM assignment column exists in users table'.green);
      
    } catch (error) {
      console.log('❌ Schema validation failed:'.red, error.message);
    }
    
    // Test 5: Role hierarchy validation
    console.log('\n5️⃣ Testing Role Hierarchy...'.blue.bold);
    
    const superAdmins = users.filter(u => u.role === 'SuperAdmin');
    const medicalAdvisors = users.filter(u => u.role === 'MedicalAdvisor');
    const zbms = users.filter(u => u.role === 'ZonalBusinessManager');
    const abms = users.filter(u => u.role === 'SalesPerson');
    
    console.log('🏗️ Role Hierarchy Validation:'.yellow);
    console.log(`   SuperAdmin: ${superAdmins.length} (Expected: 1+)`.white);
    console.log(`   Medical Advisor: ${medicalAdvisors.length} (Expected: 1)`.white);
    console.log(`   Zonal Business Manager: ${zbms.length} (Expected: 2+)`.white);
    console.log(`   Area Business Manager: ${abms.length} (Expected: 3+)`.white);
    
    // Validation checks
    const validations = [];
    
    if (superAdmins.length >= 1) validations.push('✅ SuperAdmin exists');
    else validations.push('❌ No SuperAdmin found');
    
    if (medicalAdvisors.length >= 1) validations.push('✅ Medical Advisor exists');
    else validations.push('❌ No Medical Advisor found');
    
    if (zbms.length >= 2) validations.push('✅ Multiple ZBMs exist');
    else validations.push('⚠️ Less than 2 ZBMs found');
    
    if (abms.length >= 3) validations.push('✅ Multiple ABMs exist');
    else validations.push('⚠️ Less than 3 ABMs found');
    
    console.log('\n📋 Validation Results:'.yellow);
    validations.forEach(validation => console.log(`   ${validation}`.white));
    
    // Test 6: Workflow readiness
    console.log('\n6️⃣ Testing Workflow Readiness...'.blue.bold);
    
    const workflowChecks = [];
    
    // Check if ABMs have assigned ZBMs
    const abmsWithZBM = abms.filter(abm => abm.assigned_zbm_id);
    if (abmsWithZBM.length > 0) {
      workflowChecks.push(`✅ ${abmsWithZBM.length} ABMs have assigned ZBMs`);
    } else {
      workflowChecks.push('❌ No ABMs have assigned ZBMs');
    }
    
    // Check if Medical Advisor is active
    const activeMAs = medicalAdvisors.filter(ma => ma.isActive);
    if (activeMAs.length > 0) {
      workflowChecks.push(`✅ ${activeMAs.length} active Medical Advisor(s)`);
    } else {
      workflowChecks.push('❌ No active Medical Advisors');
    }
    
    // Check if ZBMs are active
    const activeZBMs = zbms.filter(zbm => zbm.isActive);
    if (activeZBMs.length > 0) {
      workflowChecks.push(`✅ ${activeZBMs.length} active ZBM(s)`);
    } else {
      workflowChecks.push('❌ No active ZBMs');
    }
    
    console.log('🔄 Workflow Readiness:'.yellow);
    workflowChecks.forEach(check => console.log(`   ${check}`.white));
    
    // Summary
    console.log('\n📊 RBAC System Summary:'.cyan.bold);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'.cyan);
    
    const allChecks = [
      superAdmins.length >= 1,
      medicalAdvisors.length >= 1,
      zbms.length >= 1,
      abms.length >= 1,
      abmsWithZBM.length > 0,
      activeMAs.length > 0,
      activeZBMs.length > 0
    ];
    
    const passedChecks = allChecks.filter(Boolean).length;
    const totalChecks = allChecks.length;
    
    console.log(`✅ System Health: ${passedChecks}/${totalChecks} checks passed`.green);
    
    if (passedChecks === totalChecks) {
      console.log('🎉 RBAC system is fully operational!'.green.bold);
      console.log('\n🚀 Ready for production workflow:'.green);
      console.log('   1. ABM creates survey forms'.white);
      console.log('   2. ZBM reviews and approves/rejects'.white);
      console.log('   3. Medical Advisor performs final review'.white);
    } else {
      console.log('⚠️ RBAC system needs attention before full operation'.yellow.bold);
    }
    
    console.log('\n🔗 Test Login Credentials:'.cyan.bold);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'.cyan);
    
    // Display test credentials
    const testUsers = [
      { role: 'Medical Advisor', email: 'medical.advisor@medicalsystem.com', password: 'MedicalAdvisor@123' },
      { role: 'ZBM North', email: 'zbm1@medicalsystem.com', password: 'TestUser@123' },
      { role: 'ZBM South', email: 'zbm2@medicalsystem.com', password: 'TestUser@123' },
      { role: 'ABM Delhi', email: 'abm1@medicalsystem.com', password: 'TestUser@123' },
      { role: 'ABM Mumbai', email: 'abm2@medicalsystem.com', password: 'TestUser@123' },
      { role: 'ABM Bangalore', email: 'abm3@medicalsystem.com', password: 'TestUser@123' }
    ];
    
    testUsers.forEach(user => {
      console.log(`${user.role}: ${user.email} (${user.password})`.white);
    });
    
    console.log('\n🎯 Next Steps:'.yellow.bold);
    console.log('1. Start the backend server: npm run dev'.white);
    console.log('2. Start the frontend server: npm run dev'.white);
    console.log('3. Test the workflow with different user roles'.white);
    console.log('4. Verify email notifications are working'.white);
    
  } catch (error) {
    console.error('❌ RBAC system test failed:'.red.bold, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
if (require.main === module) {
  testRBACSystem()
    .catch((error) => {
      console.error('Test failed:', error);
      process.exit(1);
    });
}

module.exports = { testRBACSystem };