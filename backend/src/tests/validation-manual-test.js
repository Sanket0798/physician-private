/**
 * Manual validation testing script
 * This script tests the validation middleware with various invalid inputs
 */

const { validateField, validatePercentage, validateNonNegativeInteger, validatePositiveNumber, VALIDATION_PATTERNS } = require('../middleware/validation');

console.log('=== Validation Middleware Manual Tests ===\n');

// Test email validation
console.log('1. Email Validation Tests:');
const emailTests = [
  { value: 'valid@example.com', expected: 'valid' },
  { value: 'invalid-email', expected: 'invalid' },
  { value: '', expected: 'invalid' },
  { value: 'test@', expected: 'invalid' },
  { value: '@example.com', expected: 'invalid' }
];

emailTests.forEach(test => {
  const errors = validateField('email', test.value, {
    required: true,
    pattern: VALIDATION_PATTERNS.EMAIL,
    message: 'Invalid email format'
  });
  const result = errors.length === 0 ? 'valid' : 'invalid';
  console.log(`  ${test.value} -> ${result} (expected: ${test.expected}) ${result === test.expected ? '✓' : '✗'}`);
});

// Test UUID validation
console.log('\n2. UUID Validation Tests:');
const uuidTests = [
  { value: '123e4567-e89b-12d3-a456-426614174000', expected: 'valid' },
  { value: 'invalid-uuid', expected: 'invalid' },
  { value: '123e4567-e89b-12d3-a456', expected: 'invalid' },
  { value: '', expected: 'invalid' }
];

uuidTests.forEach(test => {
  const errors = validateField('user_id', test.value, {
    required: true,
    pattern: VALIDATION_PATTERNS.UUID,
    message: 'Invalid UUID format'
  });
  const result = errors.length === 0 ? 'valid' : 'invalid';
  console.log(`  ${test.value} -> ${result} (expected: ${test.expected}) ${result === test.expected ? '✓' : '✗'}`);
});

// Test percentage validation
console.log('\n3. Percentage Validation Tests:');
const percentageTests = [
  { value: 50, expected: 'valid' },
  { value: 0, expected: 'valid' },
  { value: 100, expected: 'valid' },
  { value: -10, expected: 'invalid' },
  { value: 150, expected: 'invalid' },
  { value: 'invalid', expected: 'invalid' }
];

percentageTests.forEach(test => {
  const errors = validatePercentage('percentage_field', test.value);
  const result = errors.length === 0 ? 'valid' : 'invalid';
  console.log(`  ${test.value} -> ${result} (expected: ${test.expected}) ${result === test.expected ? '✓' : '✗'}`);
});

// Test non-negative integer validation
console.log('\n4. Non-Negative Integer Validation Tests:');
const integerTests = [
  { value: 0, expected: 'valid' },
  { value: 10, expected: 'valid' },
  { value: -5, expected: 'invalid' },
  { value: 10.5, expected: 'invalid' },
  { value: 'invalid', expected: 'invalid' }
];

integerTests.forEach(test => {
  const errors = validateNonNegativeInteger('count_field', test.value);
  const result = errors.length === 0 ? 'valid' : 'invalid';
  console.log(`  ${test.value} -> ${result} (expected: ${test.expected}) ${result === test.expected ? '✓' : '✗'}`);
});

// Test positive number validation
console.log('\n5. Positive Number Validation Tests:');
const positiveTests = [
  { value: 1, expected: 'valid' },
  { value: 10.5, expected: 'valid' },
  { value: 0, expected: 'valid' },
  { value: -5, expected: 'invalid' },
  { value: 'invalid', expected: 'invalid' }
];

positiveTests.forEach(test => {
  const errors = validatePositiveNumber('time_field', test.value);
  const result = errors.length === 0 ? 'valid' : 'invalid';
  console.log(`  ${test.value} -> ${result} (expected: ${test.expected}) ${result === test.expected ? '✓' : '✗'}`);
});

// Test phone validation
console.log('\n6. Phone Validation Tests:');
const phoneTests = [
  { value: '+1234567890', expected: 'valid' },
  { value: '1234567890', expected: 'valid' },
  { value: '+91-9876543210', expected: 'invalid' }, // contains dash
  { value: 'invalid-phone', expected: 'invalid' },
  { value: '', expected: 'valid' } // optional field
];

phoneTests.forEach(test => {
  const errors = validateField('phone', test.value, {
    required: false,
    pattern: VALIDATION_PATTERNS.PHONE,
    message: 'Invalid phone format'
  });
  const result = errors.length === 0 ? 'valid' : 'invalid';
  console.log(`  ${test.value} -> ${result} (expected: ${test.expected}) ${result === test.expected ? '✓' : '✗'}`);
});

// Test pincode validation
console.log('\n7. Pincode Validation Tests:');
const pincodeTests = [
  { value: '123456', expected: 'valid' },
  { value: '12345', expected: 'invalid' }, // too short
  { value: '1234567', expected: 'invalid' }, // too long
  { value: 'abcdef', expected: 'invalid' }, // not numeric
  { value: '', expected: 'invalid' } // required field
];

pincodeTests.forEach(test => {
  const errors = validateField('pincode', test.value, {
    required: true,
    pattern: /^[0-9]{6}$/,
    message: 'Pincode must be a 6-digit number'
  });
  const result = errors.length === 0 ? 'valid' : 'invalid';
  console.log(`  ${test.value} -> ${result} (expected: ${test.expected}) ${result === test.expected ? '✓' : '✗'}`);
});

console.log('\n=== Manual Validation Tests Complete ===');