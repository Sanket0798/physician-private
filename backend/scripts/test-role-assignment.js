const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function testRoleAssignment() {
  console.log('🧪 Testing Role Assignment System...'.cyan.bold);
  
  try {
    // Check pending users (users without roles)
    console.log('\n1️⃣ Checking pending users...'.blue.bold);
    
    const pendingUsers = await prisma.user.findMany({
      where: {
        OR: [
          { role: null },
          { isActive: false }
        ]
      },
      select: {
        user_id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        created_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    
    console.log(`📋 Found ${pendingUsers.length} pending users:`.yellow);
    
    if (pendingUsers.length === 0) {
      console.log('   No pending users found'.gray);
    } else {
      pendingUsers.forEach((user, index) => {
        console.log(`   ${index + 1}. ${user.name} (${user.email})`.white);
        console.log(`      Role: ${user.role || 'Not assigned'}`.gray);
        console.log(`      Active: ${user.isActive}`.gray);
        console.log(`      Created: ${new Date(user.created_at).toLocaleDateString()}`.gray);
        console.log('');
      });
    }
    
    // Check role distribution
    console.log('\n2️⃣ Current role distribution...'.blue.bold);
    
    const roleStats = await prisma.user.groupBy({
      by: ['role'],
      where: {
        isActive: true
      },
      _count: {
        role: true
      }
    });
    
    console.log('📊 Active users by role:'.yellow);
    roleStats.forEach(stat => {
      const roleName = stat.role || 'No Role Assigned';
      console.log(`   ${roleName}: ${stat._count.role} users`.white);
    });
    
    // Check assignable roles
    console.log('\n3️⃣ Available assignable roles...'.blue.bold);
    
    const assignableRoles = [
      { value: 'ZonalBusinessManager', label: 'Zonal Business Manager (ZBM)' },
      { value: 'SalesPerson', label: 'Area Business Manager (ABM)' }
    ];
    
    console.log('🎯 Roles available for assignment:'.yellow);
    assignableRoles.forEach(role => {
      console.log(`   • ${role.label} (${role.value})`.white);
    });
    
    console.log('\n🚫 Restricted roles (not assignable):'.yellow);
    console.log('   • SuperAdmin (single user role)'.gray);
    console.log('   • MedicalAdvisor (single user role)'.gray);
    
    // Summary
    console.log('\n📊 System Summary:'.cyan.bold);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'.cyan);
    
    const totalUsers = await prisma.user.count();
    const activeUsers = await prisma.user.count({ where: { isActive: true } });
    const usersWithoutRole = await prisma.user.count({ where: { role: null } });
    
    console.log(`✅ Total users: ${totalUsers}`.green);
    console.log(`✅ Active users: ${activeUsers}`.green);
    console.log(`⚠️  Users without role: ${usersWithoutRole}`.yellow);
    console.log(`📋 Pending approval: ${pendingUsers.length}`.blue);
    
    if (pendingUsers.length > 0) {
      console.log('\n🎯 Next Steps:'.yellow.bold);
      console.log('1. Login as SuperAdmin to the admin dashboard'.white);
      console.log('2. Navigate to "Pending Salesperson Requests" section'.white);
      console.log('3. Click "Approve & Assign Role" for each pending user'.white);
      console.log('4. Select appropriate role (ZBM or ABM) for each user'.white);
    } else {
      console.log('\n🎉 All users have been processed!'.green.bold);
    }
    
  } catch (error) {
    console.error('❌ Role assignment test failed:'.red.bold, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
if (require.main === module) {
  testRoleAssignment()
    .catch((error) => {
      console.error('Test failed:', error);
      process.exit(1);
    });
}

module.exports = { testRoleAssignment };