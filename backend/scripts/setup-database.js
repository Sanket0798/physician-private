const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Medical Survey System Database...\n');

// Check if .env file exists
const envPath = path.join(process.cwd(), '.env');
if (!fs.existsSync(envPath)) {
  console.error('❌ .env file not found. Please copy .env.example to .env and configure your database settings.');
  process.exit(1);
}

// Load environment variables
require('dotenv').config();

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('❌ DATABASE_URL not found in .env file.');
  process.exit(1);
}

console.log('📋 Database Configuration:');
console.log(`   URL: ${databaseUrl.replace(/:[^:]*@/, ':****@')}\n`);

try {
  // Generate Prisma client
  console.log('🔧 Generating Prisma client...');
  execSync('npx prisma generate', { stdio: 'inherit' });
  console.log('✅ Prisma client generated successfully\n');

  // Run database migration
  console.log('🗄️  Running database migration...');
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
  console.log('✅ Database migration completed successfully\n');

  console.log('🎉 Database setup completed successfully!');
  console.log('\n📝 Next steps:');
  console.log('   1. Start your application: npm run dev');
  console.log('   2. Access Prisma Studio: npx prisma studio');
  console.log('   3. View your database schema: npx prisma db pull\n');

} catch (error) {
  console.error('\n❌ Database setup failed:');
  console.error(error.message);
  console.log('\n🔧 Troubleshooting:');
  console.log('   1. Make sure MySQL is running on your system');
  console.log('   2. Verify your database credentials in .env file');
  console.log('   3. Ensure the database "medical_survey_db" exists');
  console.log('   4. Check if the MySQL user has proper permissions\n');
  
  console.log('💡 To create the database manually:');
  console.log('   mysql -u root -p');
  console.log('   CREATE DATABASE medical_survey_db;');
  console.log('   GRANT ALL PRIVILEGES ON medical_survey_db.* TO "root"@"localhost";');
  console.log('   FLUSH PRIVILEGES;\n');
  
  process.exit(1);
}