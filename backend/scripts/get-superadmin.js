const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function getSuperAdmin() {
  try {
    const admin = await prisma.user.findFirst({
      where: { role: 'SuperAdmin' },
      select: { email: true, name: true, user_id: true }
    });
    console.log('SuperAdmin found:', admin);
    
    // Also check pending users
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
        isActive: true
      }
    });
    
    console.log(`\nPending users (${pendingUsers.length}):`);
    pendingUsers.forEach(user => {
      console.log(`- ${user.name} (${user.email}) - Role: ${user.role || 'null'}, Active: ${user.isActive}`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

getSuperAdmin();