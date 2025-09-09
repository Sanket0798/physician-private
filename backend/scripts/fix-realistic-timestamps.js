const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function fixRealisticTimestamps() {
  try {
    console.log('🔧 Creating realistic timestamps for survey forms...'.yellow);

    // Get all survey forms ordered by ID
    const surveyForms = await prisma.$queryRaw`
      SELECT id FROM survey_forms ORDER BY id ASC
    `;

    console.log(`📊 Found ${surveyForms.length} survey forms to update`.blue);

    // Create realistic timestamps spread over the last 6 months
    const now = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(now.getMonth() - 6);

    const timeSpan = now.getTime() - sixMonthsAgo.getTime();

    console.log('🕐 Updating timestamps with realistic dates...'.yellow);

    for (let i = 0; i < surveyForms.length; i++) {
      const record = surveyForms[i];
      
      // Create a random timestamp within the last 6 months
      // Earlier records get earlier timestamps
      const progress = i / surveyForms.length;
      const randomOffset = Math.random() * 0.1 - 0.05; // ±5% randomness
      const adjustedProgress = Math.max(0, Math.min(1, progress + randomOffset));
      
      const createdTime = new Date(sixMonthsAgo.getTime() + (timeSpan * adjustedProgress));
      
      // Updated time is 0-30 days after created time
      const updatedTime = new Date(createdTime.getTime() + (Math.random() * 30 * 24 * 60 * 60 * 1000));
      
      // Update both survey_forms and survey_form_unique tables
      await prisma.$executeRaw`
        UPDATE survey_forms 
        SET created_at = ${createdTime}, updated_at = ${updatedTime}
        WHERE id = ${record.id}
      `;

      await prisma.$executeRaw`
        UPDATE survey_form_unique 
        SET created_at = ${createdTime}, updated_at = ${updatedTime}
        WHERE id = ${record.id}
      `;

      // Show progress every 20 records
      if ((i + 1) % 20 === 0 || i === surveyForms.length - 1) {
        console.log(`✅ Updated ${i + 1}/${surveyForms.length} records`.green);
      }
    }

    console.log('\n🎉 Realistic timestamps created successfully!'.green);

    // Show sample of updated records
    console.log('\n📋 Sample of updated timestamps:'.blue);
    const sampleRecords = await prisma.$queryRaw`
      SELECT id, created_at, updated_at 
      FROM survey_forms 
      ORDER BY created_at ASC 
      LIMIT 5
    `;

    sampleRecords.forEach(record => {
      console.log(`  ID ${record.id}: created=${record.created_at.toISOString().slice(0, 19)}, updated=${record.updated_at.toISOString().slice(0, 19)}`.cyan);
    });

    console.log('\n📋 Latest records:'.blue);
    const latestRecords = await prisma.$queryRaw`
      SELECT id, created_at, updated_at 
      FROM survey_forms 
      ORDER BY created_at DESC 
      LIMIT 3
    `;

    latestRecords.forEach(record => {
      console.log(`  ID ${record.id}: created=${record.created_at.toISOString().slice(0, 19)}, updated=${record.updated_at.toISOString().slice(0, 19)}`.cyan);
    });

  } catch (error) {
    console.error('❌ Error creating realistic timestamps:'.red, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the fix if this file is executed directly
if (require.main === module) {
  fixRealisticTimestamps()
    .then(() => {
      console.log('\nRealistic timestamps fix completed successfully!'.green);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Realistic timestamps fix failed:'.red, error);
      process.exit(1);
    });
}

module.exports = fixRealisticTimestamps;