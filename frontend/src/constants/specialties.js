// Medical Specialties Configuration
// This file centralizes all specialty options for consistency across the application

export const MEDICAL_SPECIALTIES = [
  {
    value: 'Hematologist',
    label: 'Hematologist',
    icon: 'Stethoscope'
  },
  {
    value: 'Oncologist',
    label: 'Oncologist',
    icon: 'ShieldCheck'
  },
  {
    value: 'Pediatric Onco',
    label: 'Pediatric Onco',
    icon: 'User'
  },
  {
    value: 'Medical & Hemato-Oncologist',
    label: 'Medical & Hemato-Oncologist',
    icon: 'Stethoscope'
  },
  {
    value: 'Pediatric Hematologist',
    label: 'Pediatric Hematologist',
    icon: 'User'
  },
  {
    value: 'Other',
    label: 'Other (please specify)',
    icon: 'PlusCircle'
  }
];

// Helper function to get specialty values only
export const getSpecialtyValues = () => MEDICAL_SPECIALTIES.map(s => s.value);

// Helper function to check if a specialty is predefined (not "Other")
export const isPredefinedSpecialty = (specialty) => {
  return MEDICAL_SPECIALTIES.some(s => s.value === specialty && s.value !== 'Other');
};