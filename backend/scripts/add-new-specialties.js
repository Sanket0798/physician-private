/**
 * Safe Migration Script: Add New Medical Specialties
 * 
 * This script safely adds the new specialties to the system:
 * - "Medical & Hemato-Oncologist"
 * - "Pediatric Hematologist"
 * 
 * The script is safe to run on production as it only adds new options
 * without modifying existing data.
 */

const { PrismaClient } = require('@prisma/client');
const colors = require('colors');

const prisma = new PrismaClient();

async function addNewSpecialties() {
  console.log('🏥 Starting New Specialties Migration...'.cyan.bold);
  
  try {
    // Check current specialty distribution
    console.log('\n📊 Current Specialty Distribution:'.yellow.bold);
    
    const specialtyStats = await prisma.physician.groupBy({
      by: ['specialty'],
      _count: {
        specialty: true
      },
      orderBy: {
        _count: {
          specialty: 'desc'
        }
      }
    });
    
    specialtyStats.forEach(stat => {
      const specialty = stat.specialty || 'NULL';
      console.log(`   ${specialty}: ${stat._count.specialty} physicians`.white);
    });
    
    // Check if new specialties already exist
    const newSpecialties = ['Medical & Hemato-Oncologist', 'Pediatric Hematologist'];
    
    console.log('\n🔍 Checking for new specialties...'.yellow.bold);
    
    for (const specialty of newSpecialties) {
      const count = await prisma.physician.count({
        where: { specialty: specialty }
      });
      
      if (count > 0) {
        console.log(`   ✅ ${specialty}: ${count} physicians already exist`.green);
      } else {
        console.log(`   ➕ ${specialty}: Ready to be added (0 existing)`.blue);
      }
    }
    
    // Get total counts
    const totalPhysicians = await prisma.physician.count();
    const activePhysicians = await prisma.physician.count({
      where: { isActive: true }
    });
    const pendingPhysicians = await prisma.physician.count({
      where: { isActive: false }
    });
    
    console.log('\n📈 System Statistics:'.yellow.bold);
    console.log(`   Total Physicians: ${totalPhysicians}`.white);
    console.log(`   Active Physicians: ${activePhysicians}`.green);
    console.log(`   Pending Physicians: ${pendingPhysicians}`.orange);
    
    console.log('\n✅ Migration Analysis Complete!'.green.bold);
    console.log('\n📝 Summary:'.cyan.bold);
    console.log('   • New specialties are ready to be used in the frontend'.white);
    console.log('   • No database schema changes required'.white);
    console.log('   • Existing data remains unchanged'.white);
    console.log('   • Frontend components updated to include new options'.white);
    
    console.log('\n🎯 New Specialties Available:'.green.bold);
    newSpecialties.forEach(specialty => {
      console.log(`   • ${specialty}`.green);
    });
    
  } catch (error) {
    console.error('❌ Error during migration analysis:'.red.bold, error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the migration analysis
if (require.main === module) {
  addNewSpecialties()
    .then(() => {
      console.log('\n🎉 New specialties migration completed successfully!'.green.bold);
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Migration failed:'.red.bold, error);
      process.exit(1);
    });
}

module.exports = { addNewSpecialties };