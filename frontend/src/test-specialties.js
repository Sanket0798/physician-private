// Test script to verify the new specialties are properly configured
import { MEDICAL_SPECIALTIES, getSpecialtyValues, isPredefinedSpecialty } from './constants/specialties.js';

console.log('=== Testing Medical Specialties Configuration ===');
console.log('All specialties:', MEDICAL_SPECIALTIES);
console.log('Specialty values:', getSpecialtyValues());

// Test the new specialties
const newSpecialties = ['Medical & Hemato-Oncologist', 'Pediatric Hematologist'];
newSpecialties.forEach(specialty => {
  console.log(`${specialty}: isPredefined = ${isPredefinedSpecialty(specialty)}`);
});

// Test existing specialties
const existingSpecialties = ['Hematologist', 'Oncologist', 'Pediatric Onco'];
existingSpecialties.forEach(specialty => {
  console.log(`${specialty}: isPredefined = ${isPredefinedSpecialty(specialty)}`);
});

console.log('Other: isPredefined =', isPredefinedSpecialty('Other'));
console.log('=== Test Complete ===');