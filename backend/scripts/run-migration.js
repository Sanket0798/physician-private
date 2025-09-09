#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

console.log('🚀 Medical Survey System - Database Migration');
console.log('============================================\n');

try {
  console.log('📋 Step 1: Checking Prisma setup...');
  
  // Generate Prisma client
  console.log('🔧 Generating Prisma client...');
  execSync('npx prisma generate', { stdio: 'inherit', cwd: process.cwd() });
  
  // Push database schema
  console.log('🗄️  Pushing database schema...');
  execSync('npx prisma db push --force-reset', { stdio: 'inherit', cwd: process.cwd() });
  
  console.log('\n📋 Step 2: Running data population script...');
  
  // Run the population script
  execSync('node scripts/clean-and-populate-db.js', { stdio: 'inherit', cwd: process.cwd() });
  
  console.log('\n🎉 Migration completed successfully!');
  console.log('\n📊 Next steps:');
  console.log('1. Start the server: npm run dev');
  console.log('2. Test the API endpoints');
  console.log('3. View data in Prisma Studio: npx prisma studio');
  
} catch (error) {
  console.error('\n💥 Migration failed:', error.message);
  console.error('\n🔧 Troubleshooting:');
  console.error('1. Check your DATABASE_URL in .env file');
  console.error('2. Ensure MySQL server is running');
  console.error('3. Verify database permissions');
  console.error('4. Run: npm install to ensure dependencies');
  process.exit(1);
}