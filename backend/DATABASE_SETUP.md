# Database Setup Guide

This guide will help you set up the MySQL database for the Medical Survey System.

## Prerequisites

1. **MySQL Server** - Make sure MySQL is installed and running on your system
2. **Node.js** - Required for running the setup scripts
3. **Environment Configuration** - Properly configured `.env` file

## Quick Setup

### 1. Configure Environment Variables

Copy the example environment file and update the database credentials:

```bash
cp .env.example .env
```

Update the `DATABASE_URL` in your `.env` file:

```env
DATABASE_URL="mysql://username:password@localhost:3306/medical_survey_db"
```

Replace `username` and `password` with your MySQL credentials.

### 2. Create Database

Connect to MySQL and create the database:

```sql
mysql -u root -p
CREATE DATABASE medical_survey_db;
GRANT ALL PRIVILEGES ON medical_survey_db.* TO "your_username"@"localhost";
FLUSH PRIVILEGES;
EXIT;
```

### 3. Run Database Setup

Use the automated setup script:

```bash
node scripts/setup-database.js
```

Or run the commands manually:

```bash
# Generate Prisma client
npx prisma generate

# Run database migration
npx prisma migrate dev --name init
```

## Database Schema

The system includes four main tables:

### Users Table
- Manages user authentication and roles (SuperAdmin, SalesPerson)
- Stores user profile information and activation status

### Physicians Table
- Stores physician information including specialty and contact details
- Supports custom physician entries created by users
- Links to the user who created the physician record

### Hospitals Table
- Manages hospital information including location and contact details
- Supports custom hospital entries created by users
- Links to the user who created the hospital record

### Survey Forms Table
- Comprehensive medical survey data collection
- Extensive patient statistics and treatment information
- Links to user, physician, and hospital records
- Supports draft and submitted status

## Verification

After setup, verify your database:

```bash
# View database schema
npx prisma db pull

# Open Prisma Studio to browse data
npx prisma studio
```

## Troubleshooting

### Connection Issues

1. **Authentication Failed**: Verify MySQL credentials in `.env`
2. **Database Not Found**: Ensure `medical_survey_db` database exists
3. **Permission Denied**: Grant proper privileges to your MySQL user

### Common MySQL Commands

```sql
-- Check if database exists
SHOW DATABASES;

-- Check user privileges
SHOW GRANTS FOR 'username'@'localhost';

-- Reset user password
ALTER USER 'username'@'localhost' IDENTIFIED BY 'new_password';
```

### Reset Database

To start fresh:

```bash
# Reset database
npx prisma migrate reset

# Or drop and recreate
mysql -u root -p -e "DROP DATABASE IF EXISTS medical_survey_db; CREATE DATABASE medical_survey_db;"
```

## Development Commands

```bash
# Generate Prisma client after schema changes
npx prisma generate

# Create new migration
npx prisma migrate dev --name migration_name

# Apply migrations in production
npx prisma migrate deploy

# View and edit data
npx prisma studio
```

## Production Considerations

1. **Environment Variables**: Use secure credentials and connection pooling
2. **Migrations**: Always backup before running migrations in production
3. **Monitoring**: Set up database monitoring and logging
4. **Security**: Use SSL connections and restrict database access