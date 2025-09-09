const prisma = require('../config/database');
const bcrypt = require('bcryptjs');

async function createTestUsers() {
  try {
    console.log('Creating test users...');

    // Check if users already exist
    const existingAdmin = await prisma.user.findUnique({
      where: { email: 'admin@medicalsystem.com' }
    });

    const existingSales = await prisma.user.findUnique({
      where: { email: 'sales@medicalsystem.com' }
    });

    if (existingAdmin && existingSales) {
      console.log('Test users already exist!');
      return;
    }

    // Create SuperAdmin user
    if (!existingAdmin) {
      const hashedAdminPassword = await bcrypt.hash('admin123', 10);
      const adminUser = await prisma.user.create({
        data: {
          email: 'admin@medicalsystem.com',
          name: 'System Administrator',
          phone: '+91-9999999999',
          role: 'SuperAdmin',
          isActive: true,
          password: hashedAdminPassword
        }
      });
      console.log('✅ SuperAdmin user created:', adminUser.email);
    }

    // Create SalesPerson user
    if (!existingSales) {
      const hashedSalesPassword = await bcrypt.hash('sales123', 10);
      const salesUser = await prisma.user.create({
        data: {
          email: 'sales@medicalsystem.com',
          name: 'Sales Person',
          phone: '+91-8888888888',
          role: 'SalesPerson',
          isActive: true,
          password: hashedSalesPassword
        }
      });
      console.log('✅ SalesPerson user created:', salesUser.email);
    }

    console.log('\n🎉 Test users setup completed!');
    console.log('You can now login with:');
    console.log('SuperAdmin: admin@medicalsystem.com / admin123');
    console.log('SalesPerson: sales@medicalsystem.com / sales123');

  } catch (error) {
    console.error('❌ Error creating test users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run if called directly
if (require.main === module) {
  createTestUsers();
}

module.exports = { createTestUsers };