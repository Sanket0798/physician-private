const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const colors = require('colors');

const prisma = new PrismaClient();

async function createTestPendingUser() {
  console.log('🧪 Creating test pending user for role assignment demo...'.cyan.bold);
  
  try {
    const hashedPassword = await bcrypt.hash('TestUser@123', 10);
    
    // Create a test user without role (pending approval)
    const testUser = await prisma.user.create({
      data: {
        email: 'test.pending@medicalsystem.com',
        name: 'John Doe (Test User)',
        password: hashedPassword,
        role: null, // No role assigned - will be assigned by SuperAdmin
        isActive: false, // Pending approval
        phone: '+1234567890'
      },
      select: {
        user_id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        created_at: true
      }
    });
    
    console.log('✅ Test pending user created successfully!'.green.bold);
    console.log('\n📋 User Details:'.yellow);
    console.log(`   Name: ${testUser.name}`.white);
    console.log(`   Email: ${testUser.email}`.white);
    console.log(`   Password: TestUser@123`.white);
    console.log(`   Role: ${testUser.role || 'Not assigned (pending)'}`.white);
    console.log(`   Active: ${testUser.isActive}`.white);
    console.log(`   Created: ${new Date(testUser.created_at).toLocaleString()}`.white);
    
    console.log('\n🎯 Testing Instructions:'.cyan.bold);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'.cyan);
    console.log('1. Login as SuperAdmin to the admin dashboard'.white);
    console.log('2. You should see this user in "Pending Salesperson Requests"'.white);
    console.log('3. Click "Approve & Assign Role" button'.white);
    console.log('4. Select either:'.white);
    console.log('   • Zonal Business Manager (ZBM) - for regional management'.gray);
    console.log('   • Area Business Manager (ABM) - for form creation'.gray);
    console.log('5. Click "Approve & Assign Role" to complete the process'.white);
    
    console.log('\n📧 Email Notifications:'.yellow.bold);
    console.log('• User will receive approval email with role assignment'.white);
    console.log('• User can then login with their assigned role permissions'.white);
    
    console.log('\n🔗 Dashboard URLs:'.blue.bold);
    console.log('• SuperAdmin: http://localhost:3000/admin/dashboard'.white);
    console.log('• Registration: http://localhost:3000/auth'.white);
    
  } catch (error) {
    if (error.code === 'P2002') {
      console.log('ℹ️  Test user already exists, skipping creation'.yellow);
      
      // Show existing user details
      const existingUser = await prisma.user.findUnique({
        where: { email: 'test.pending@medicalsystem.com' },
        select: {
          user_id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          created_at: true
        }
      });
      
      if (existingUser) {
        console.log('\n📋 Existing User Details:'.yellow);
        console.log(`   Name: ${existingUser.name}`.white);
        console.log(`   Email: ${existingUser.email}`.white);
        console.log(`   Role: ${existingUser.role || 'Not assigned (pending)'}`.white);
        console.log(`   Active: ${existingUser.isActive}`.white);
      }
    } else {
      console.error('❌ Error creating test user:'.red.bold, error);
      throw error;
    }
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
if (require.main === module) {
  createTestPendingUser()
    .catch((error) => {
      console.error('Script failed:', error);
      process.exit(1);
    });
}

module.exports = { createTestPendingUser };