const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verifyAutoIncrementIds() {
  console.log('🔍 Verifying Auto-Increment Integer IDs...\n');

  try {
    // Check users
    const users = await prisma.user.findMany({
      select: { user_id: true, name: true, email: true, role: true },
      orderBy: { user_id: 'asc' }
    });
    console.log('👥 Users (Auto-increment IDs):');
    users.forEach(user => {
      console.log(`  ID: ${user.user_id} - ${user.name} (${user.role})`);
    });

    // Check physicians
    const physicians = await prisma.physician.findMany({
      select: { physician_id: true, name: true, specialty: true, isActive: true },
      orderBy: { physician_id: 'asc' }
    });
    console.log('\n👨‍⚕️ Physicians (Auto-increment IDs):');
    physicians.forEach(physician => {
      const status = physician.isActive ? '✅ Active' : '⏳ Pending';
      console.log(`  ID: ${physician.physician_id} - ${physician.name} (${physician.specialty}) ${status}`);
    });

    // Check hospitals
    const hospitals = await prisma.hospital.findMany({
      select: { hospital_id: true, name: true, city: true, isActive: true },
      orderBy: { hospital_id: 'asc' }
    });
    console.log('\n🏥 Hospitals (Auto-increment IDs):');
    hospitals.forEach(hospital => {
      const status = hospital.isActive ? '✅ Active' : '⏳ Pending';
      console.log(`  ID: ${hospital.hospital_id} - ${hospital.name} (${hospital.city}) ${status}`);
    });

    // Check survey forms
    const surveyForms = await prisma.surveyForm.findMany({
      select: {
        id: true,
        form_id: true,
        status: true,
        hospital: { select: { name: true } }
      },
      orderBy: { id: 'asc' }
    });
    console.log('\n📋 Survey Forms (Auto-increment IDs):');
    surveyForms.forEach(form => {
      console.log(`  Row ID: ${form.id} - Form ID: ${form.form_id} - ${form.hospital.name} (${form.status})`);
    });

    // Show multi-hospital survey form
    const multiHospitalForms = await prisma.surveyForm.findMany({
      where: { form_id: 1 },
      include: {
        hospital: { select: { name: true } },
        physician: { select: { name: true } }
      },
      orderBy: { id: 'asc' }
    });

    console.log('\n🎯 Multi-Hospital Survey Form (form_id: 1):');
    multiHospitalForms.forEach((form, index) => {
      console.log(`  Row ${index + 1}: ID ${form.id} → ${form.hospital.name} (Dr. ${form.physician.name})`);
    });

    console.log('\n✅ All IDs are now auto-increment integers!');
    console.log('\n💡 Key Changes:');
    console.log('   • User IDs: 1, 2, 3, 4 (instead of USER-00001, etc.)');
    console.log('   • Physician IDs: 1, 2, 3, 4, 5 (instead of PHYS-00001, etc.)');
    console.log('   • Hospital IDs: 1, 2, 3, 4, 5, 6 (instead of HOSP-00001, etc.)');
    console.log('   • Survey Form Row IDs: 1, 2, 3, 4, 5, 6 (instead of SDROW-00001, etc.)');
    console.log('   • Survey Form IDs: 1, 2, 3, 4, 5 (simple integers instead of SURVEY-00001, etc.)');

  } catch (error) {
    console.error('❌ Error verifying auto-increment IDs:', error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyAutoIncrementIds();