const { PrismaClient } = require('@prisma/client');

// Create a singleton Prisma client instance
let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient({
    log: ['warn', 'error'], // Only log warnings and errors in production
  });
} else {
  // In development, use a global variable to preserve the instance
  // across hot reloads in development
  if (!global.__prisma) {
    global.__prisma = new PrismaClient({
      log: process.env.PRISMA_LOG_LEVEL === 'debug' 
        ? ['query', 'info', 'warn', 'error'] 
        : ['warn', 'error'], // Only show warnings and errors by default
    });
  }
  prisma = global.__prisma;
}


// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

module.exports = prisma;