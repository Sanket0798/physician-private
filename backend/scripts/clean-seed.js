const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Clean Seed Script
 * Drops all data except users table data for fresh seeding while preserving login accounts
 */
async function cleanSeed() {
    console.log('🧹 Starting clean seed process...');
    console.log('📋 This will preserve users table data but remove all other data\n');

    try {
        // Show current data counts before cleaning
        const beforeCounts = {
            users: await prisma.user.count(),
            physicians: await prisma.physician.count(),
            hospitals: await prisma.hospital.count(),
            surveyForms: await prisma.surveyForm.count(),
        };

        console.log('📊 Current data counts:');
        console.log(`   👥 Users: ${beforeCounts.users}`);
        console.log(`   👨‍⚕️ Physicians: ${beforeCounts.physicians}`);
        console.log(`   🏥 Hospitals: ${beforeCounts.hospitals}`);
        console.log(`   📋 Survey Forms: ${beforeCounts.surveyForms}\n`);

        // Delete in order to respect foreign key constraints
        console.log('🗑️  Deleting survey forms...');
        const deletedSurveyForms = await prisma.surveyForm.deleteMany({});
        console.log(`   ✅ Deleted ${deletedSurveyForms.count} survey forms`);

        console.log('🗑️  Deleting physicians...');
        const deletedPhysicians = await prisma.physician.deleteMany({});
        console.log(`   ✅ Deleted ${deletedPhysicians.count} physicians`);

        console.log('🗑️  Deleting hospitals...');
        const deletedHospitals = await prisma.hospital.deleteMany({});
        console.log(`   ✅ Deleted ${deletedHospitals.count} hospitals`);

        // Show final counts
        const afterCounts = {
            users: await prisma.user.count(),
            physicians: await prisma.physician.count(),
            hospitals: await prisma.hospital.count(),
            surveyForms: await prisma.surveyForm.count(),
        };

        console.log('\n📊 Final data counts:');
        console.log(`   👥 Users: ${afterCounts.users} (preserved)`);
        console.log(`   👨‍⚕️ Physicians: ${afterCounts.physicians}`);
        console.log(`   🏥 Hospitals: ${afterCounts.hospitals}`);
        console.log(`   📋 Survey Forms: ${afterCounts.surveyForms}`);

        console.log('\n🎉 Clean seed completed successfully!');
        console.log('💡 Users table preserved for login functionality');
        console.log('📝 You can now run "npm run db:seed" to add fresh test data');

    } catch (error) {
        console.error('❌ Error during clean seed:', error);
        throw error;
    }
}

async function main() {
    try {
        await cleanSeed();
    } catch (error) {
        console.error('❌ Clean seed failed:', error);
        process.exit(1);
    }
}

main()
    .catch((e) => {
        console.error('❌ Clean seed process failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });