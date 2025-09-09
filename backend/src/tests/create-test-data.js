const prisma = require('../config/database');
const bcrypt = require('bcryptjs');

/**
 * Create test data for survey form testing
 */
async function createTestData() {
  console.log('🔧 Creating test data for survey form system...\n');

  try {
    // 1. Create SuperAdmin user if not exists
    console.log('1. Creating SuperAdmin user...');
    
    let superAdmin = await prisma.user.findFirst({
      where: { role: 'SuperAdmin', isActive: true }
    });

    if (!superAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      superAdmin = await prisma.user.create({
        data: {
          email: 'admin@medicalsystem.com',
          name: 'System Administrator',
          password: hashedPassword,
          role: 'SuperAdmin',
          isActive: true
        }
      });
      console.log(`✅ SuperAdmin created: ${superAdmin.name}`);
    } else {
      console.log(`✅ SuperAdmin already exists: ${superAdmin.name}`);
    }

    // 2. Create SalesPerson user if not exists
    console.log('\n2. Creating SalesPerson user...');
    
    let salesPerson = await prisma.user.findFirst({
      where: { role: 'SalesPerson', isActive: true }
    });

    if (!salesPerson) {
      const hashedPassword = await bcrypt.hash('sales123', 10);
      salesPerson = await prisma.user.create({
        data: {
          email: 'sales@medicalsystem.com',
          name: 'Sales Representative',
          password: hashedPassword,
          role: 'SalesPerson',
          isActive: true
        }
      });
      console.log(`✅ SalesPerson created: ${salesPerson.name}`);
    } else {
      console.log(`✅ SalesPerson already exists: ${salesPerson.name}`);
    }

    // 3. Create test physicians
    console.log('\n3. Creating test physicians...');
    
    const physicians = [
      {
        name: 'Dr. John Smith',
        specialty: 'Hematology',
        email: 'dr.smith@hospital.com',
        phone: '+1-555-0101',
        created_by: superAdmin.user_id,
        is_custom: false,
        isActive: true
      },
      {
        name: 'Dr. Sarah Johnson',
        specialty: 'Oncology',
        email: 'dr.johnson@hospital.com',
        phone: '+1-555-0102',
        created_by: superAdmin.user_id,
        is_custom: false,
        isActive: true
      },
      {
        name: 'Dr. Michael Brown',
        specialty: 'Bone Marrow Transplant',
        email: 'dr.brown@hospital.com',
        phone: '+1-555-0103',
        created_by: salesPerson.user_id,
        is_custom: true,
        isActive: true
      }
    ];

    for (const physicianData of physicians) {
      const existingPhysician = await prisma.physician.findFirst({
        where: { email: physicianData.email }
      });

      if (!existingPhysician) {
        const physician = await prisma.physician.create({
          data: physicianData
        });
        console.log(`✅ Physician created: ${physician.name} (${physician.specialty})`);
      } else {
        console.log(`✅ Physician already exists: ${existingPhysician.name}`);
      }
    }

    // 4. Create test hospitals
    console.log('\n4. Creating test hospitals...');
    
    const hospitals = [
      {
        name: 'City General Hospital',
        address: '123 Main Street',
        city: 'New York',
        state: 'NY',
        pincode: '10001',
        email: 'info@citygeneral.com',
        phone: '+1-555-1001',
        created_by: superAdmin.user_id,
        is_custom: false,
        isActive: true
      },
      {
        name: 'Metropolitan Medical Center',
        address: '456 Oak Avenue',
        city: 'Los Angeles',
        state: 'CA',
        pincode: '90001',
        email: 'contact@metromedical.com',
        phone: '+1-555-1002',
        created_by: superAdmin.user_id,
        is_custom: false,
        isActive: true
      },
      {
        name: 'Regional Cancer Institute',
        address: '789 Pine Road',
        city: 'Chicago',
        state: 'IL',
        pincode: '60601',
        email: 'info@regionalcancer.com',
        phone: '+1-555-1003',
        created_by: salesPerson.user_id,
        is_custom: true,
        isActive: true
      }
    ];

    for (const hospitalData of hospitals) {
      const existingHospital = await prisma.hospital.findFirst({
        where: { email: hospitalData.email }
      });

      if (!existingHospital) {
        const hospital = await prisma.hospital.create({
          data: hospitalData
        });
        console.log(`✅ Hospital created: ${hospital.name} (${hospital.city}, ${hospital.state})`);
      } else {
        console.log(`✅ Hospital already exists: ${existingHospital.name}`);
      }
    }

    console.log('\n🎉 Test data creation completed successfully!');
    
    // Display summary
    const userCount = await prisma.user.count();
    const physicianCount = await prisma.physician.count();
    const hospitalCount = await prisma.hospital.count();
    
    console.log('\n📊 Database Summary:');
    console.log(`   - Users: ${userCount}`);
    console.log(`   - Physicians: ${physicianCount}`);
    console.log(`   - Hospitals: ${hospitalCount}`);

  } catch (error) {
    console.error('❌ Error creating test data:', error);
    console.error('Stack trace:', error.stack);
  }
}

// Run the script if this file is executed directly
if (require.main === module) {
  createTestData()
    .then(() => {
      console.log('\n✅ Test data creation completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Test data creation failed:', error);
      process.exit(1);
    });
}

module.exports = { createTestData };