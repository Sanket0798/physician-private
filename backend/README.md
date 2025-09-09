# Medical Survey System

A comprehensive Node.js API system for managing medical surveys with role-based access control, designed for healthcare professionals to collect and manage bone marrow transplant (BMT) patient data.

## 🏥 Overview

The Medical Survey System is a RESTful API that enables healthcare organizations to:
- Manage physician and hospital information
- Collect comprehensive medical survey data for BMT patients
- Implement role-based access control with approval workflows
- Track patient statistics, treatment outcomes, and survival rates

## ✨ Features

### Core Functionality
- **User Management**: Role-based authentication (SuperAdmin, SalesPerson)
- **Physician Management**: CRUD operations with approval workflows
- **Hospital Management**: CRUD operations with approval workflows  
- **Survey Forms**: Comprehensive medical data collection for BMT patients
- **Approval Workflows**: SuperAdmin approval required for SalesPerson-created entities

### Medical Data Collection
- Patient statistics by disease type (AML, ALL, CML, CLL, MM, Lymphoma, etc.)
- Treatment protocols and drug usage percentages
- Graft vs Host Disease (GVHD) monitoring and outcomes
- Survival rates and mortality statistics
- Engraftment timelines and graft failure tracking

### Security & Validation
- JWT-based authentication
- Role-based authorization
- Input validation and sanitization
- Protected API endpoints
- Comprehensive error handling

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MySQL Server
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd medical-survey-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your database credentials:
   ```env
   DATABASE_URL="mysql://username:password@localhost:3306/medical_survey_db"
   JWT_SECRET=your-super-secret-jwt-key-here
   PORT=3000
   ```

4. **Set up the database**
   ```bash
   # Create database
   mysql -u root -p -e "CREATE DATABASE medical_survey_db;"
   
   # Run setup script
   npm run db:setup
   
   # Run migrations
   npm run db:migrate
   
   # Seed initial data
   npm run db:seed
   ```

5. **Start the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

The API will be available at `http://localhost:3000`

## 📚 API Documentation

### Authentication Endpoints
```
POST /api/auth/register    # Register new user (requires approval)
POST /api/auth/login       # User login
POST /api/auth/logout      # User logout
```

### User Management
```
GET    /api/users          # Get all users (SuperAdmin only)
GET    /api/users/pending  # Get pending users (SuperAdmin only)
PUT    /api/users/:id/approve # Approve user (SuperAdmin only)
```

### Physician Management
```
GET    /api/physicians     # Get all physicians
POST   /api/physicians     # Create physician
GET    /api/physicians/pending # Get pending physicians (SuperAdmin only)
PUT    /api/physicians/:id/approve # Approve physician (SuperAdmin only)
```

### Hospital Management
```
GET    /api/hospitals      # Get all hospitals
POST   /api/hospitals      # Create hospital
GET    /api/hospitals/pending # Get pending hospitals (SuperAdmin only)
PUT    /api/hospitals/:id/approve # Approve hospital (SuperAdmin only)
```

### Survey Forms
```
GET    /api/surveyForms    # Get survey forms
POST   /api/surveyForms    # Create survey form
PUT    /api/surveyForms/:id # Update survey form
```

### Health Check
```
GET    /health             # System health check
```

## 🗄️ Database Schema

### Core Tables
- **Users**: Authentication and role management
- **Physicians**: Doctor information and specialties
- **Hospitals**: Healthcare facility information
- **Survey Forms**: Comprehensive medical survey data

### Key Relationships
- Users create and manage physicians, hospitals, and survey forms
- Survey forms link patients to specific physicians and hospitals
- Approval workflows track entity status and creator relationships

## 🛠️ Available Scripts

```bash
# Development
npm run dev              # Start with nodemon
npm start               # Start production server

# Database Management
npm run db:setup        # Complete database setup
npm run db:migrate      # Run Prisma migrations
npm run db:generate     # Generate Prisma client
npm run db:seed         # Seed initial data
npm run db:studio       # Open Prisma Studio
npm run db:reset        # Reset database

# Testing & Verification
npm run db:test         # Test database connection
npm run db:test-schema  # Verify database schema
npm run db:verify-migrations # Verify migrations
```

## 🔐 User Roles & Permissions

### SuperAdmin
- Full system access
- Approve user registrations
- Approve physician and hospital creations
- Create entities without approval
- View all system data

### SalesPerson
- Create physicians and hospitals (requires approval)
- Create and manage survey forms
- View approved entities only
- Limited system access

## 📊 Survey Data Fields

The system collects comprehensive BMT patient data including:

### Patient Statistics
- Monthly patient counts by disease type
- BMT procedure types (Allogeneic, Autologous)
- Pediatric patient tracking

### Treatment Protocols
- Immunosuppressive drug usage percentages
- Prophylaxis treatment statistics
- Monitoring protocol compliance

### Clinical Outcomes
- GVHD development and organ involvement
- Treatment response rates
- Survival and mortality statistics
- Engraftment timelines

## 🧪 Testing

The system includes comprehensive testing suites:

```bash
# Run complete system verification
node src/tests/complete-system-test.js

# Individual test suites
node src/tests/system-verification.js
node src/tests/final-integration-test.js
node src/tests/approval-workflow-test.js
```

## 📁 Project Structure

```
medical-survey-system/
├── src/
│   ├── config/          # Database and app configuration
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Authentication, validation, error handling
│   ├── routes/          # API route definitions
│   ├── utils/           # Utility functions and helpers
│   ├── tests/           # Test suites
│   └── app.js           # Express application setup
├── prisma/
│   ├── migrations/      # Database migrations
│   ├── schema.prisma    # Database schema
│   └── seed.js          # Initial data seeding
├── scripts/             # Setup and utility scripts
├── docs/                # Additional documentation
└── server.js            # Application entry point
```

## 🔧 Configuration

### Environment Variables
- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment mode
- `DATABASE_URL`: MySQL connection string
- `JWT_SECRET`: JWT signing secret
- `JWT_EXPIRES_IN`: Token expiration time
- `ALLOWED_ORIGINS`: CORS allowed origins

### Database Configuration
- Uses Prisma ORM with MySQL
- Supports connection pooling
- Includes migration system
- Automated schema generation

## 🚀 Deployment

### Production Checklist
1. Set secure environment variables
2. Configure production database
3. Run database migrations
4. Set up SSL certificates
5. Configure reverse proxy (nginx/Apache)
6. Set up monitoring and logging
7. Configure backup strategies

### Docker Support
The application can be containerized using Docker. Ensure database connectivity and environment variables are properly configured.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
1. Check the documentation in the `/docs` folder
2. Review the database setup guide
3. Run the system verification tests
4. Check the integration status in `INTEGRATION_COMPLETE.md`

## 🔄 System Status

✅ **FULLY OPERATIONAL** - All components integrated and tested
- Authentication & Authorization: Working
- Database Integration: Complete
- API Endpoints: Functional
- Approval Workflows: Implemented
- Data Validation: Active
- Error Handling: Comprehensive

---

*Last updated: August 2025*