# Database Migration Guide

This guide explains how to clean and populate the Medical Survey System database with data extracted from the Excel file.

## 📋 Overview

The migration process includes:
- **Clean Database**: Removes all existing data
- **Create Users**: SuperAdmin and Sales Team members
- **Populate Hospitals**: 15 major hospitals with BMT facilities across India
- **Populate Physicians**: 20 renowned hematologists and BMT specialists
- **Generate Sample Surveys**: Realistic medical survey data

## 🚀 Quick Start

### Option 1: Full Migration (Recommended)
```bash
npm run db:full-migration
```

### Option 2: Step by Step
```bash
# Generate Prisma client
npx prisma generate

# Reset database schema
npx prisma db push --force-reset

# Populate with data
npm run db:clean-populate
```

## 📊 Data Sources

### Excel Data Extraction
The migration extracts data from the provided Excel file containing:

#### Hospitals (15 entries)
- **Government Hospitals**: AIIMS Delhi, Tata Memorial Hospital
- **Private Hospitals**: Apollo, Fortis, Max, Manipal, CMC Vellore, etc.
- **Coverage**: Major cities across India (Mumbai, Delhi, Chennai, Bangalore, etc.)

#### Physicians (20 entries)
- **Specialties**: 
  - Bone Marrow Transplant
  - Hematology
  - Pediatric Hematology
  - Medical Oncology
  - Pediatric Oncology
- **Experience**: 11-30+ years
- **Qualifications**: MD, DM Hematology/Oncology

#### Sales Team (10 entries)
- **Territories**: North, South, East, West, Central, North East India
- **Experience**: 4-10 years
- **Role**: SalesPerson with territory assignments

## 🏥 Hospital Data Structure

```javascript
{
  name: "Tata Memorial Hospital",
  address: "Dr. E Borges Road, Parel",
  city: "Mumbai",
  state: "Maharashtra",
  pincode: "400012",
  email: "info@tmc.gov.in",
  phone: "+91-22-2417-7000",
  type: "Government"
}
```

## 👨‍⚕️ Physician Data Structure

```javascript
{
  name: "Dr. Mammen Chandy",
  specialty: "Bone Marrow Transplant",
  email: "mammen.chandy@hospital.com",
  phone: "+91-98765-43201",
  experience: "30+ years",
  qualification: "MD, DM Hematology"
}
```

## 👥 Sales Team Data Structure

```javascript
{
  name: "Rajesh Kumar Sharma",
  email: "rajesh.sharma@medicalsurvey.com",
  phone: "+91-98765-54301",
  role: "SalesPerson",
  territory: "North India",
  experience: "8 years"
}
```

## 📋 Sample Survey Data

The migration creates realistic survey forms with:

### Patient Statistics
- Monthly patient volumes (10-65 patients)
- BMT patient distribution (Allogeneic vs Autologous)
- Disease-wise breakdown (AML, ALL, CML, CLL, MM, Lymphoma, etc.)
- Pediatric patient ratios

### Treatment Data
- Immunosuppressive drug usage percentages
- Prophylaxis treatment statistics
- Monitoring protocol compliance
- GVHD development and management

### Clinical Outcomes
- Survival rates (100-day and 1-year)
- Disease-free survival statistics
- Transplant-related mortality
- Engraftment timelines

## 🔐 Default Login Credentials

### SuperAdmin
- **Email**: admin@medicalsystem.com
- **Password**: admin123
- **Role**: SuperAdmin
- **Permissions**: Full system access

### Sales Team (All have password: sales123)
- rajesh.sharma@medicalsurvey.com (North India)
- priya.agarwal@medicalsurvey.com (West India)
- suresh.iyer@medicalsurvey.com (South India)
- anjali.kapoor@medicalsurvey.com (East India)
- vikram.singh@medicalsurvey.com (Central India)
- meera.joshi@medicalsurvey.com (North East India)
- arjun.gupta@medicalsurvey.com (Mumbai Metro)
- kavita.nair@medicalsurvey.com (Delhi NCR)
- ravi.patel@medicalsurvey.com (Gujarat)
- deepa.menon@medicalsurvey.com (Kerala)

## 📈 Data Statistics

After migration, you'll have:
- **1 SuperAdmin** user
- **10 SalesPerson** users
- **15 Hospitals** across India
- **20 Physicians** (BMT specialists)
- **8 Sample Survey Forms** with realistic medical data

## 🔧 Troubleshooting

### Common Issues

1. **Database Connection Error**
   ```bash
   # Check your .env file
   DATABASE_URL="mysql://username:password@localhost:3306/medical_survey_db"
   ```

2. **Prisma Client Not Generated**
   ```bash
   npx prisma generate
   ```

3. **Foreign Key Constraints**
   ```bash
   # Use force reset
   npx prisma db push --force-reset
   ```

4. **Permission Denied**
   ```bash
   # Check MySQL user permissions
   GRANT ALL PRIVILEGES ON medical_survey_db.* TO 'username'@'localhost';
   ```

### Verification Steps

1. **Check Database Tables**
   ```bash
   npx prisma studio
   ```

2. **Test API Endpoints**
   ```bash
   # Start server
   npm run dev
   
   # Test health endpoint
   curl http://localhost:3000/health
   ```

3. **Verify User Login**
   ```bash
   # Test SuperAdmin login
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@medicalsystem.com","password":"admin123"}'
   ```

## 📝 Migration Log

The migration script provides detailed logging:
- ✅ Success indicators for each step
- 📊 Summary statistics
- 🔐 Login credentials display
- ❌ Error messages with troubleshooting hints

## 🔄 Re-running Migration

To clean and repopulate the database:

```bash
# Full clean and repopulate
npm run db:full-migration

# Or just the data population
npm run db:clean-populate
```

**⚠️ Warning**: This will delete all existing data including any survey forms created after the initial migration.

## 📚 Next Steps

After successful migration:

1. **Start Development Server**
   ```bash
   npm run dev
   ```

2. **Test API Endpoints**
   - Authentication: `/api/auth/login`
   - Users: `/api/users`
   - Physicians: `/api/physicians`
   - Hospitals: `/api/hospitals`
   - Survey Forms: `/api/surveyForms`

3. **View Data in Prisma Studio**
   ```bash
   npx prisma studio
   ```

4. **Create Additional Test Data**
   - Use the API endpoints to create more physicians, hospitals, or survey forms
   - Test the approval workflows

## 🎯 Data Quality

The migrated data includes:
- **Realistic Medical Data**: Based on actual BMT center statistics
- **Geographic Distribution**: Hospitals across major Indian cities
- **Specialty Coverage**: All major hematology subspecialties
- **Territory Mapping**: Sales team aligned with geographic regions
- **Clinical Accuracy**: Survey data within medically realistic ranges

This ensures the system can be demonstrated with meaningful, realistic data that reflects actual medical survey scenarios.