const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const colors = require('colors');

const prisma = new PrismaClient();

async function createTestUsers() {
  console.log('🚀 Creating test users for RBAC demonstration...'.cyan.bold);
  
  try {
    const hashedPassword = await bcrypt.hash('TestUser@123', 10);
    
    // Create test ZBM users
    console.log('👥 Creating Zonal Business Manager users...'.blue);
    
    const zbm1 = await prisma.user.upsert({
      where: { email: 'zbm1@medicalsystem.com' },
      update: {},
      create: {
        email: 'zbm1@medicalsystem.com',
        name: 'John Smith (ZBM North)',
        password: hashedPassword,
        role: 'ZonalBusinessManager',
        isActive: true,
        phone: '+1234567891'
      }
    });
    
    const zbm2 = await prisma.user.upsert({
      where: { email: 'zbm2@medicalsystem.com' },
      update: {},
      create: {
        email: 'zbm2@medicalsystem.com',
        name: 'Sarah Johnson (ZBM South)',
        password: hashedPassword,
        role: 'ZonalBusinessManager',
        isActive: true,
        phone: '+1234567892'
      }
    });
    
    // Create test ABM users (SalesPerson role)
    console.log('👤 Creating Area Business Manager users...'.green);
    
    const abm1 = await prisma.user.upsert({
      where: { email: 'abm1@medicalsystem.com' },
      update: {},
      create: {
        email: 'abm1@medicalsystem.com',
        name: 'Mike Wilson (ABM Delhi)',
        password: hashedPassword,
        role: 'SalesPerson',
        isActive: true,
        phone: '+1234567893'
      }
    });
    
    const abm2 = await prisma.user.upsert({
      where: { email: 'abm2@medicalsystem.com' },
      update: {},
      create: {
        email: 'abm2@medicalsystem.com',
        name: 'Lisa Chen (ABM Mumbai)',
        password: hashedPassword,
        role: 'SalesPerson',
        isActive: true,
        phone: '+1234567894'
      }
    });
    
    const abm3 = await prisma.user.upsert({
      where: { email: 'abm3@medicalsystem.com' },
      update: {},
      create: {
        email: 'abm3@medicalsystem.com',
        name: 'David Kumar (ABM Bangalore)',
        password: hashedPassword,
        role: 'SalesPerson',
        isActive: true,
        phone: '+1234567895'
      }
    });
    
    // Assign ZBMs to ABMs
    console.log('🔗 Assigning ZBMs to ABMs...'.yellow);
    
    await prisma.user.update({
      where: { user_id: abm1.user_id },
      data: { assigned_zbm_id: zbm1.user_id }
    });
    
    await prisma.user.update({
      where: { user_id: abm2.user_id },
      data: { assigned_zbm_id: zbm1.user_id }
    });
    
    await prisma.user.update({
      where: { user_id: abm3.user_id },
      data: { assigned_zbm_id: zbm2.user_id }
    });
    
    console.log('\n📊 Test Users Created Successfully:'.cyan.bold);
    console.log('✅ Medical Advisor: medical.advisor@medicalsystem.com (Password: MedicalAdvisor@123)'.green);
    console.log('✅ ZBM North: zbm1@medicalsystem.com (Password: TestUser@123)'.blue);
    console.log('✅ ZBM South: zbm2@medicalsystem.com (Password: TestUser@123)'.blue);
    console.log('✅ ABM Delhi: abm1@medicalsystem.com (Password: TestUser@123) → Assigned to ZBM North'.yellow);
    console.log('✅ ABM Mumbai: abm2@medicalsystem.com (Password: TestUser@123) → Assigned to ZBM North'.yellow);
    console.log('✅ ABM Bangalore: abm3@medicalsystem.com (Password: TestUser@123) → Assigned to ZBM South'.yellow);
    
    console.log('\n🎯 Role Hierarchy:'.cyan.bold);
    console.log('SuperAdmin → Medical Advisor → Zonal Business Manager → Area Business Manager'.white);
    
    console.log('\n📋 Workflow:'.cyan.bold);
    console.log('1. ABM creates and submits survey forms'.white);
    console.log('2. ZBM reviews and approves/rejects forms'.white);
    console.log('3. Medical Advisor performs final review and approval'.white);
    
    console.log('\n🎉 RBAC system is ready for testing!'.green.bold);
    
  } catch (error) {
    console.error('❌ Error creating test users:'.red.bold, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
if (require.main === module) {
  createTestUsers()
    .catch((error) => {
      console.error('Script failed:', error);
      process.exit(1);
    });
}

module.exports = { createTestUsers };