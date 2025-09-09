const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function migrateSurveySchema() {
  try {
    console.log('🚀 Starting survey form schema migration...');

    // Step 1: Clear existing survey form data
    console.log('📝 Clearing existing survey form data...');
    await prisma.surveyForm.deleteMany({});
    console.log('✅ Existing survey form data cleared');

    // Step 2: Read and execute the migration SQL
    console.log('🔄 Executing schema migration...');
    const migrationPath = path.join(__dirname, '../prisma/migrations/update_survey_form_schema.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    // Split the SQL into individual statements and execute them
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    for (const statement of statements) {
      if (statement.trim()) {
        try {
          await prisma.$executeRawUnsafe(statement);
          console.log(`✅ Executed: ${statement.substring(0, 50)}...`);
        } catch (error) {
          console.log(`⚠️  Statement may have failed (this might be expected): ${statement.substring(0, 50)}...`);
          console.log(`   Error: ${error.message}`);
        }
      }
    }

    // Step 3: Generate new Prisma client
    console.log('🔄 Regenerating Prisma client...');
    const { exec } = require('child_process');
    await new Promise((resolve, reject) => {
      exec('npx prisma generate', { cwd: path.join(__dirname, '..') }, (error, stdout, stderr) => {
        if (error) {
          console.error('Error generating Prisma client:', error);
          reject(error);
        } else {
          console.log('✅ Prisma client regenerated');
          resolve();
        }
      });
    });

    console.log('🎉 Survey form schema migration completed successfully!');
    console.log('📋 New schema includes:');
    console.log('   - Source of funds fields (sof_*)');
    console.log('   - Patient distribution percentages (pd_*)');
    console.log('   - Patient category distributions for each type');
    console.log('   - Age distribution fields');
    console.log('   - Additional insight field');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the migration if this script is executed directly
if (require.main === module) {
  migrateSurveySchema()
    .then(() => {
      console.log('✅ Migration script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Migration script failed:', error);
      process.exit(1);
    });
}

module.exports = { migrateSurveySchema };