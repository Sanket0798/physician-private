const { generateToken } = require('../utils/jwtUtils');
const { requirePermission, requireSuperAdmin, requireSalesPerson, requireOwnershipOrSuperAdmin } = require('../middleware/authorization');
const { ROLES, HTTP_STATUS, ERROR_CODES } = require('../config/constants');

// Mock request and response objects for testing
const createMockReq = (user = null) => ({
  user,
  params: {},
  body: {},
  headers: {}
});

const createMockRes = () => {
  const res = {
    statusCode: null,
    responseData: null,
    statusCalls: [],
    jsonCalls: []
  };
  res.status = function(code) {
    this.statusCode = code;
    this.statusCalls.push(code);
    return this;
  };
  res.json = function(data) {
    this.responseData = data;
    this.jsonCalls.push(data);
    return this;
  };
  return res;
};

const createMockNext = () => {
  const next = function() {
    next.called = true;
    next.callCount++;
  };
  next.called = false;
  next.callCount = 0;
  return next;
};

// Test users
const superAdminUser = {
  user_id: 'super-admin-id',
  email: 'admin@test.com',
  role: ROLES.SUPER_ADMIN
};

const salesPersonUser = {
  user_id: 'sales-person-id',
  email: 'sales@test.com',
  role: ROLES.SALES_PERSON
};

console.log('🧪 Starting Manual Authorization Tests...\n');

// Test 1: SuperAdmin accessing users.getAll (should succeed)
console.log('Test 1: SuperAdmin accessing users.getAll');
const req1 = createMockReq(superAdminUser);
const res1 = createMockRes();
const next1 = createMockNext();
const middleware1 = requirePermission('users.getAll');

middleware1(req1, res1, next1);

if (next1.called) {
  console.log('✅ PASS: SuperAdmin can access users.getAll');
} else {
  console.log('❌ FAIL: SuperAdmin should be able to access users.getAll');
}

// Test 2: SalesPerson accessing users.getAll (should fail)
console.log('\nTest 2: SalesPerson accessing users.getAll');
const req2 = createMockReq(salesPersonUser);
const res2 = createMockRes();
const next2 = createMockNext();
const middleware2 = requirePermission('users.getAll');

middleware2(req2, res2, next2);

if (res2.statusCalls.length > 0 && res2.statusCalls[0] === HTTP_STATUS.FORBIDDEN) {
  console.log('✅ PASS: SalesPerson correctly denied access to users.getAll');
} else {
  console.log('❌ FAIL: SalesPerson should be denied access to users.getAll');
}

// Test 3: SalesPerson accessing surveyForms.create (should succeed)
console.log('\nTest 3: SalesPerson accessing surveyForms.create');
const req3 = createMockReq(salesPersonUser);
const res3 = createMockRes();
const next3 = createMockNext();
const middleware3 = requirePermission('surveyForms.create');

middleware3(req3, res3, next3);

if (next3.called) {
  console.log('✅ PASS: SalesPerson can access surveyForms.create');
} else {
  console.log('❌ FAIL: SalesPerson should be able to access surveyForms.create');
}

// Test 4: SuperAdmin accessing surveyForms.create (should fail)
console.log('\nTest 4: SuperAdmin accessing surveyForms.create');
const req4 = createMockReq(superAdminUser);
const res4 = createMockRes();
const next4 = createMockNext();
const middleware4 = requirePermission('surveyForms.create');

middleware4(req4, res4, next4);

if (res4.statusCalls.length > 0 && res4.statusCalls[0] === HTTP_STATUS.FORBIDDEN) {
  console.log('✅ PASS: SuperAdmin correctly denied access to surveyForms.create');
} else {
  console.log('❌ FAIL: SuperAdmin should be denied access to surveyForms.create');
}

// Test 5: Both roles accessing physicians.create (should succeed for both)
console.log('\nTest 5: Both roles accessing physicians.create');
const req5a = createMockReq(superAdminUser);
const res5a = createMockRes();
const next5a = createMockNext();
const middleware5a = requirePermission('physicians.create');

middleware5a(req5a, res5a, next5a);

const req5b = createMockReq(salesPersonUser);
const res5b = createMockRes();
const next5b = createMockNext();
const middleware5b = requirePermission('physicians.create');

middleware5b(req5b, res5b, next5b);

if (next5a.called && next5b.called) {
  console.log('✅ PASS: Both SuperAdmin and SalesPerson can access physicians.create');
} else {
  console.log('❌ FAIL: Both roles should be able to access physicians.create');
}

// Test 6: Resource ownership test
console.log('\nTest 6: Resource ownership test');
const req6a = createMockReq(salesPersonUser);
req6a.params.user_id = salesPersonUser.user_id; // Own resource
const res6a = createMockRes();
const next6a = createMockNext();
const middleware6a = requireOwnershipOrSuperAdmin('user_id');

middleware6a(req6a, res6a, next6a);

const req6b = createMockReq(salesPersonUser);
req6b.params.user_id = 'other-user-id'; // Other's resource
const res6b = createMockRes();
const next6b = createMockNext();
const middleware6b = requireOwnershipOrSuperAdmin('user_id');

middleware6b(req6b, res6b, next6b);

if (next6a.called && res6b.statusCalls.length > 0) {
  console.log('✅ PASS: Resource ownership correctly enforced');
} else {
  console.log('❌ FAIL: Resource ownership should be enforced');
}

// Test 7: No authentication test
console.log('\nTest 7: No authentication test');
const req7 = createMockReq(null); // No user
const res7 = createMockRes();
const next7 = createMockNext();
const middleware7 = requirePermission('users.getAll');

middleware7(req7, res7, next7);

if (res7.statusCalls.length > 0 && res7.statusCalls[0] === HTTP_STATUS.UNAUTHORIZED) {
  console.log('✅ PASS: Unauthenticated request correctly rejected');
} else {
  console.log('❌ FAIL: Unauthenticated request should be rejected');
}

console.log('\n🏁 Manual Authorization Tests Complete!');

// Display permission mapping for verification
console.log('\n📋 Current Permission Mapping:');
const { PERMISSIONS } = require('../config/constants');
Object.entries(PERMISSIONS).forEach(([permission, roles]) => {
  console.log(`  ${permission}: [${roles.join(', ')}]`);
});