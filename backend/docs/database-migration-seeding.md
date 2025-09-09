# Database Migration and Seeding Guide

## Overview

This document describes the database migration and seeding process for the Medical Survey System. The system uses Prisma ORM with MySQL database to manage all data operations.

## Database Schema

The system includes four main tables:

### 1. Users Table
- **Purpose**: Manages user authentication and role-based access
- **Key Fields**: user_id (UUID), email (unique), password, role (enum), isActive
- **Roles**: SuperAdmin, SalesPerson

### 2. Physicians Table
- **Purpose**: Stores physician information for survey assignments
- **Key Fields**: physician_id (UUID), name, specialty, email, phone, is_custom, isActive
- **Relationships**: Created by Users, referenced in SurveyForms

### 3. Hospitals Table
- **Purpose**: Stores hospital information for survey assignments
- **Key Fields**: hospital_id (UUID), name, address, city, state, pincode, is_custom, isActive
- **Relationships**: Created by Users, referenced in SurveyForms

### 4. SurveyForms Table
- **Purpose**: Stores comprehensive medical survey data with 50+ statistical fields
- **Key Fields**: id (UUID), form_id, user_id, physician_id, hospital_id, status
- **Statistical Fields**: Patient counts, treatment percentages, survival rates, GVHD statistics
- **Relationships**: References Users, Physicians, and Hospitals

## Migration Process

### 1. Generate Migrations
```bash
# Generate new migration based on schema changes
npm run db:migrate

# Or use Prisma directly
npx prisma migrate dev --name migration_name
```

### 2. Apply Migrations
```bash
# Apply pending migrations
npx prisma migrate deploy

# Reset database and apply all migrations (development only)
npm run db:reset
```

### 3. Generate Prisma Client
```bash
# Generate Prisma client after schema changes
npm run db:generate

# Or use Prisma directly
npx prisma generate
```

## Seeding Process

### 1. Seed Script Location
- **File**: `prisma/seed.js`
- **Purpose**: Populates database with initial test data

### 2. Seed Data Includes

#### Test Users
- **SuperAdmin**: admin@medicalsystem.com / admin123
- **SalesPerson**: sales@medicalsystem.com / sales123
- **Pending User**: pending@medicalsystem.com / pending123 (requires approval)

#### Test Physicians
- Dr. John Smith (Hematology) - Active
- Dr. Sarah Johnson (Oncology) - Active
- Dr. Custom Physician (Cardiology) - Pending approval

#### Test Hospitals
- City General Hospital (New York, NY) - Active
- Metropolitan Medical Center (Los Angeles, CA) - Active
- Custom Test Hospital (Chicago, IL) - Pending approval

#### Sample Survey Forms
- SURVEY-001: Complete submitted form with full statistical data
- SURVEY-002: Draft form with partial data

### 3. Running Seed Script
```bash
# Run seed script
npm run db:seed

# Or use Prisma directly
npx prisma db seed
```

## Testing and Verification

### 1. Schema Testing
```bash
# Test database schema and sample data
npm run db:test-schema
```

**Tests Include**:
- Table existence verification
- Data integrity checks
- Relationship validation
- Constraint verification

### 2. Migration Verification
```bash
# Verify migrations and database structure
npm run db:verify-migrations
```

**Verification Includes**:
- Table structure validation
- Foreign key relationships
- Enum constraints
- Data type verification
- Default value checks

### 3. Manual Database Inspection
```bash
# Open Prisma Studio for visual inspection
npm run db:studio
```

## Database Commands Reference

### Development Commands
```bash
# Setup database from scratch
npm run db:setup

# Run migrations
npm run db:migrate

# Generate Prisma client
npm run db:generate

# Seed database with test data
npm run db:seed

# Reset database (WARNING: Deletes all data)
npm run db:reset
```

### Testing Commands
```bash
# Test database connection
npm run db:test

# Test schema and data integrity
npm run db:test-schema

# Verify migration completeness
npm run db:verify-migrations
```

### Inspection Commands
```bash
# Open Prisma Studio
npm run db:studio

# View database status
npx prisma migrate status

# View database schema
npx prisma db pull
```

## Environment Configuration

### Required Environment Variables
```env
# Database connection
DATABASE_URL="mysql://username:password@localhost:3306/database_name"

# JWT configuration
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h
```

### Database Connection Format
```
mysql://[username]:[password]@[host]:[port]/[database_name]
```

## Troubleshooting

### Common Issues

#### 1. Migration Conflicts
```bash
# Reset migrations (development only)
npx prisma migrate reset

# Force push schema changes
npx prisma db push --force-reset
```

#### 2. Seed Script Failures
- Check database connection
- Verify required tables exist
- Ensure no duplicate data conflicts

#### 3. Prisma Client Issues
```bash
# Regenerate Prisma client
npx prisma generate

# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 4. Permission Errors
- Verify database user permissions
- Check MySQL service status
- Validate connection string format

### Verification Steps

1. **Database Connection**: Run `npm run db:test`
2. **Schema Integrity**: Run `npm run db:test-schema`
3. **Migration Status**: Run `npx prisma migrate status`
4. **Data Verification**: Run `npm run db:verify-migrations`

## Best Practices

### Development
- Always backup database before major migrations
- Test migrations on development environment first
- Use descriptive migration names
- Keep seed data realistic but not sensitive

### Production
- Never use `db:reset` in production
- Use `migrate deploy` for production migrations
- Backup database before applying migrations
- Monitor migration performance

### Security
- Use strong database passwords
- Limit database user permissions
- Keep connection strings secure
- Regular security updates

## File Structure

```
project/
├── prisma/
│   ├── schema.prisma          # Database schema definition
│   ├── seed.js               # Database seeding script
│   └── migrations/           # Migration history
├── src/tests/
│   ├── database-schema-test.js      # Schema testing
│   └── migration-verification.js   # Migration verification
└── docs/
    └── database-migration-seeding.md # This documentation
```

## Support

For issues with database migrations or seeding:
1. Check this documentation
2. Review error logs
3. Verify environment configuration
4. Test with fresh database instance
5. Consult Prisma documentation: https://www.prisma.io/docs/