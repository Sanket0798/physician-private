/**
 * Validation script for the Postman collection
 * This script validates the structure and completeness of the Postman collection
 */

const fs = require('fs');
const path = require('path');

// Load the collection
const collectionPath = path.join(__dirname, 'medical-survey-api.postman_collection.json');
const collection = JSON.parse(fs.readFileSync(collectionPath, 'utf8'));

console.log('🔍 Validating Medical Survey System Postman Collection...\n');

// Validation results
let validationResults = {
  passed: 0,
  failed: 0,
  warnings: 0
};

function logResult(type, message) {
  const icons = { pass: '✅', fail: '❌', warn: '⚠️' };
  console.log(`${icons[type]} ${message}`);
  validationResults[type === 'pass' ? 'passed' : type === 'fail' ? 'failed' : 'warnings']++;
}

// Test 1: Basic collection structure
if (collection.info && collection.info.name && collection.item) {
  logResult('pass', 'Collection has valid basic structure');
} else {
  logResult('fail', 'Collection missing basic structure (info, name, item)');
}

// Test 2: Check for required folders
const requiredFolders = [
  '0. Setup & Health Check',
  '1. Authentication Flow',
  '2. User Management (SuperAdmin Only)',
  '3. Physician Management',
  '4. Hospital Management',
  '5. Survey Form Management',
  '6. Role-Based Permission Tests',
  '7. Data Validation Tests',
  '8. Error Condition Tests'
];

const folderNames = collection.item.map(folder => folder.name);
requiredFolders.forEach(requiredFolder => {
  if (folderNames.includes(requiredFolder)) {
    logResult('pass', `Found required folder: "${requiredFolder}"`);
  } else {
    logResult('fail', `Missing required folder: "${requiredFolder}"`);
  }
});

// Test 3: Check for environment variables
const requiredVariables = [
  'baseUrl',
  'superAdminEmail',
  'superAdminPassword',
  'salesPersonEmail',
  'salesPersonPassword',
  'superAdminToken',
  'salesPersonToken'
];

if (collection.variable) {
  const variableKeys = collection.variable.map(v => v.key);
  requiredVariables.forEach(requiredVar => {
    if (variableKeys.includes(requiredVar)) {
      logResult('pass', `Found required variable: "${requiredVar}"`);
    } else {
      logResult('fail', `Missing required variable: "${requiredVar}"`);
    }
  });
} else {
  logResult('fail', 'Collection missing variable definitions');
}

// Test 4: Check for global event scripts
if (collection.event && collection.event.length > 0) {
  const hasPrerequest = collection.event.some(e => e.listen === 'prerequest');
  const hasTest = collection.event.some(e => e.listen === 'test');
  
  if (hasPrerequest) {
    logResult('pass', 'Collection has global prerequest script');
  } else {
    logResult('warn', 'Collection missing global prerequest script');
  }
  
  if (hasTest) {
    logResult('pass', 'Collection has global test script');
  } else {
    logResult('warn', 'Collection missing global test script');
  }
} else {
  logResult('warn', 'Collection has no global event scripts');
}

// Test 5: Count total requests
let totalRequests = 0;
let requestsWithTests = 0;

function countRequests(items) {
  items.forEach(item => {
    if (item.item) {
      // It's a folder
      countRequests(item.item);
    } else if (item.request) {
      // It's a request
      totalRequests++;
      if (item.event && item.event.some(e => e.listen === 'test')) {
        requestsWithTests++;
      }
    }
  });
}

countRequests(collection.item);

logResult('pass', `Total requests in collection: ${totalRequests}`);
logResult('pass', `Requests with test scripts: ${requestsWithTests}`);

if (requestsWithTests === totalRequests) {
  logResult('pass', 'All requests have test scripts');
} else {
  logResult('warn', `${totalRequests - requestsWithTests} requests missing test scripts`);
}

// Test 6: Check for authentication endpoints
const authFolder = collection.item.find(folder => folder.name === '1. Authentication Flow');
if (authFolder && authFolder.item) {
  const authRequests = authFolder.item.map(req => req.name);
  const requiredAuthRequests = [
    'Check Email - Existing User',
    'Login - SuperAdmin',
    'Login - SalesPerson',
    'Register - New SalesPerson'
  ];
  
  requiredAuthRequests.forEach(reqName => {
    if (authRequests.includes(reqName)) {
      logResult('pass', `Found auth request: "${reqName}"`);
    } else {
      logResult('fail', `Missing auth request: "${reqName}"`);
    }
  });
}

// Test 7: Check for CRUD operations coverage
const crudEntities = ['User', 'Physician', 'Hospital', 'Survey Form'];
crudEntities.forEach(entity => {
  const hasCreate = JSON.stringify(collection).includes(`Create ${entity}`) || 
                   JSON.stringify(collection).includes(`create ${entity.toLowerCase()}`);
  const hasRead = JSON.stringify(collection).includes(`Get All ${entity}`) || 
                 JSON.stringify(collection).includes(`Get ${entity}`);
  
  if (hasCreate) {
    logResult('pass', `${entity} CREATE operation covered`);
  } else {
    logResult('warn', `${entity} CREATE operation not found`);
  }
  
  if (hasRead) {
    logResult('pass', `${entity} READ operation covered`);
  } else {
    logResult('warn', `${entity} READ operation not found`);
  }
});

// Test 8: Check for permission testing
const permissionFolder = collection.item.find(folder => folder.name === '6. Role-Based Permission Tests');
if (permissionFolder && permissionFolder.item && permissionFolder.item.length > 0) {
  logResult('pass', `Permission tests folder has ${permissionFolder.item.length} test cases`);
} else {
  logResult('fail', 'Permission tests folder is empty or missing');
}

// Test 9: Check for validation testing
const validationFolder = collection.item.find(folder => folder.name === '7. Data Validation Tests');
if (validationFolder && validationFolder.item && validationFolder.item.length > 0) {
  logResult('pass', `Validation tests folder has ${validationFolder.item.length} test cases`);
} else {
  logResult('fail', 'Validation tests folder is empty or missing');
}

// Test 10: Check for error condition testing
const errorFolder = collection.item.find(folder => folder.name === '8. Error Condition Tests');
if (errorFolder && errorFolder.item && errorFolder.item.length > 0) {
  logResult('pass', `Error condition tests folder has ${errorFolder.item.length} test cases`);
} else {
  logResult('fail', 'Error condition tests folder is empty or missing');
}

// Summary
console.log('\n📊 Validation Summary:');
console.log(`✅ Passed: ${validationResults.passed}`);
console.log(`❌ Failed: ${validationResults.failed}`);
console.log(`⚠️  Warnings: ${validationResults.warnings}`);

if (validationResults.failed === 0) {
  console.log('\n🎉 Collection validation completed successfully!');
  console.log('The Postman collection is ready for use.');
} else {
  console.log('\n🔧 Collection validation found issues that need to be addressed.');
}

// Additional recommendations
console.log('\n💡 Recommendations:');
console.log('1. Import both the collection and environment files into Postman');
console.log('2. Ensure test database is seeded with required test users');
console.log('3. Run the "Setup & Health Check" folder first to verify API connectivity');
console.log('4. Execute folders in the recommended order for best results');
console.log('5. Review the README-Postman-Collection.md for detailed usage instructions');

process.exit(validationResults.failed > 0 ? 1 : 0);