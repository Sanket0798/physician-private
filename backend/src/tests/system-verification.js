/**
 * System Verification Script
 * Verifies all components are properly wired and integrated
 */

const fs = require('fs');
const path = require('path');

// Component verification functions
function verifyFileExists(filePath, description) {
  const fullPath = path.join(process.cwd(), filePath);
  const exists = fs.existsSync(fullPath);
  console.log(`${exists ? '✅' : '❌'} ${description}: ${filePath}`);
  return exists;
}

function verifyDirectoryStructure() {
  console.log('\n=== Verifying Directory Structure ===');
  
  const requiredDirs = [
    'src',
    'src/config',
    'src/controllers',
    'src/middleware',
    'src/routes',
    'src/utils',
    'src/tests',
    'prisma',
    'prisma/migrations'
  ];
  
  let allExist = true;
  requiredDirs.forEach(dir => {
    const exists = verifyFileExists(dir, `Directory ${dir}`);
    if (!exists) allExist = false;
  });
  
  return allExist;
}

function verifyConfigFiles() {
  console.log('\n=== Verifying Configuration Files ===');
  
  const configFiles = [
    { path: 'package.json', desc: 'Package configuration' },
    { path: '.env', desc: 'Environment variables' },
    { path: 'prisma/schema.prisma', desc: 'Prisma schema' },
    { path: 'src/config/database.js', desc: 'Database configuration' },
    { path: 'src/config/constants.js', desc: 'Application constants' }
  ];
  
  let allExist = true;
  configFiles.forEach(file => {
    const exists = verifyFileExists(file.path, file.desc);
    if (!exists) allExist = false;
  });
  
  return allExist;
}

function verifyMiddleware() {
  console.log('\n=== Verifying Middleware Components ===');
  
  const middlewareFiles = [
    { path: 'src/middleware/auth.js', desc: 'Authentication middleware' },
    { path: 'src/middleware/authorization.js', desc: 'Authorization middleware' },
    { path: 'src/middleware/validation.js', desc: 'Validation middleware' },
    { path: 'src/middleware/errorHandler.js', desc: 'Error handling middleware' }
  ];
  
  let allExist = true;
  middlewareFiles.forEach(file => {
    const exists = verifyFileExists(file.path, file.desc);
    if (!exists) allExist = false;
  });
  
  return allExist;
}

function verifyControllers() {
  console.log('\n=== Verifying Controller Components ===');
  
  const controllerFiles = [
    { path: 'src/controllers/authController.js', desc: 'Authentication controller' },
    { path: 'src/controllers/userController.js', desc: 'User management controller' },
    { path: 'src/controllers/physicianController.js', desc: 'Physician controller' },
    { path: 'src/controllers/hospitalController.js', desc: 'Hospital controller' },
    { path: 'src/controllers/surveyFormController.js', desc: 'Survey form controller' }
  ];
  
  let allExist = true;
  controllerFiles.forEach(file => {
    const exists = verifyFileExists(file.path, file.desc);
    if (!exists) allExist = false;
  });
  
  return allExist;
}

function verifyRoutes() {
  console.log('\n=== Verifying Route Components ===');
  
  const routeFiles = [
    { path: 'src/routes/auth.js', desc: 'Authentication routes' },
    { path: 'src/routes/users.js', desc: 'User management routes' },
    { path: 'src/routes/physicians.js', desc: 'Physician routes' },
    { path: 'src/routes/hospitals.js', desc: 'Hospital routes' },
    { path: 'src/routes/surveyForms.js', desc: 'Survey form routes' }
  ];
  
  let allExist = true;
  routeFiles.forEach(file => {
    const exists = verifyFileExists(file.path, file.desc);
    if (!exists) allExist = false;
  });
  
  return allExist;
}

function verifyUtilities() {
  console.log('\n=== Verifying Utility Components ===');
  
  const utilityFiles = [
    { path: 'src/utils/responseHelper.js', desc: 'Response helper utilities' },
    { path: 'src/utils/errorHandler.js', desc: 'Error handling utilities' }
  ];
  
  let allExist = true;
  utilityFiles.forEach(file => {
    const exists = verifyFileExists(file.path, file.desc);
    if (!exists) allExist = false;
  });
  
  return allExist;
}

function verifyApplicationFiles() {
  console.log('\n=== Verifying Main Application Files ===');
  
  const appFiles = [
    { path: 'src/app.js', desc: 'Main application file' },
    { path: 'server.js', desc: 'Server entry point' }
  ];
  
  let allExist = true;
  appFiles.forEach(file => {
    const exists = verifyFileExists(file.path, file.desc);
    if (!exists) allExist = false;
  });
  
  return allExist;
}

function verifyTestFiles() {
  console.log('\n=== Verifying Test Components ===');
  
  const testFiles = [
    { path: 'src/tests/final-integration-test.js', desc: 'Final integration test' },
    { path: 'src/tests/medical-survey-api.postman_collection.json', desc: 'Postman collection' },
    { path: 'prisma/seed.js', desc: 'Database seed file' }
  ];
  
  let allExist = true;
  testFiles.forEach(file => {
    const exists = verifyFileExists(file.path, file.desc);
    if (!exists) allExist = false;
  });
  
  return allExist;
}

function verifyPackageDependencies() {
  console.log('\n=== Verifying Package Dependencies ===');
  
  try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const requiredDeps = [
      'express',
      'cors',
      'dotenv',
      'bcryptjs',
      'jsonwebtoken',
      '@prisma/client',
      'prisma'
    ];
    
    const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };
    let allPresent = true;
    
    requiredDeps.forEach(dep => {
      const present = allDeps[dep] !== undefined;
      console.log(`${present ? '✅' : '❌'} Dependency: ${dep}`);
      if (!present) allPresent = false;
    });
    
    return allPresent;
  } catch (error) {
    console.log('❌ Error reading package.json:', error.message);
    return false;
  }
}

function verifyRouteIntegration() {
  console.log('\n=== Verifying Route Integration in App.js ===');
  
  try {
    const appContent = fs.readFileSync('src/app.js', 'utf8');
    const requiredRoutes = [
      '/api/auth',
      '/api/users',
      '/api/physicians',
      '/api/hospitals',
      '/api/surveyForms'
    ];
    
    let allIntegrated = true;
    requiredRoutes.forEach(route => {
      const integrated = appContent.includes(`app.use('${route}'`);
      console.log(`${integrated ? '✅' : '❌'} Route integrated: ${route}`);
      if (!integrated) allIntegrated = false;
    });
    
    // Check for error handling
    const hasErrorHandler = appContent.includes('globalErrorHandler');
    console.log(`${hasErrorHandler ? '✅' : '❌'} Global error handler integrated`);
    if (!hasErrorHandler) allIntegrated = false;
    
    return allIntegrated;
  } catch (error) {
    console.log('❌ Error reading app.js:', error.message);
    return false;
  }
}

function verifyEnvironmentVariables() {
  console.log('\n=== Verifying Environment Variables ===');
  
  try {
    require('dotenv').config();
    
    const requiredEnvVars = [
      'DATABASE_URL',
      'JWT_SECRET',
      'PORT'
    ];
    
    let allPresent = true;
    requiredEnvVars.forEach(envVar => {
      const present = process.env[envVar] !== undefined;
      console.log(`${present ? '✅' : '❌'} Environment variable: ${envVar}`);
      if (!present) allPresent = false;
    });
    
    return allPresent;
  } catch (error) {
    console.log('❌ Error loading environment variables:', error.message);
    return false;
  }
}

// Main verification function
async function runSystemVerification() {
  console.log('🔍 Starting System Verification');
  console.log('===============================');
  
  const verificationResults = {
    directoryStructure: verifyDirectoryStructure(),
    configFiles: verifyConfigFiles(),
    middleware: verifyMiddleware(),
    controllers: verifyControllers(),
    routes: verifyRoutes(),
    utilities: verifyUtilities(),
    applicationFiles: verifyApplicationFiles(),
    testFiles: verifyTestFiles(),
    packageDependencies: verifyPackageDependencies(),
    routeIntegration: verifyRouteIntegration(),
    environmentVariables: verifyEnvironmentVariables()
  };
  
  console.log('\n📊 Verification Results Summary');
  console.log('================================');
  
  const passedChecks = Object.values(verificationResults).filter(result => result).length;
  const totalChecks = Object.keys(verificationResults).length;
  
  Object.entries(verificationResults).forEach(([check, passed]) => {
    console.log(`${passed ? '✅' : '❌'} ${check}: ${passed ? 'PASSED' : 'FAILED'}`);
  });
  
  console.log(`\n🎯 Overall Result: ${passedChecks}/${totalChecks} checks passed`);
  
  if (passedChecks === totalChecks) {
    console.log('🎉 All system components are properly integrated!');
    return true;
  } else {
    console.log('⚠️  Some components are missing or not properly integrated.');
    return false;
  }
}

// Export for use in other scripts
module.exports = {
  runSystemVerification
};

// Run verification if called directly
if (require.main === module) {
  runSystemVerification()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Verification error:', error);
      process.exit(1);
    });
}