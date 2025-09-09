import { formatSpecialtyForDisplay, getSpecialtyDisplayText } from '../specialtyUtils';

describe('specialtyUtils', () => {
  describe('formatSpecialtyForDisplay', () => {
    it('should return empty string for "General Medicine"', () => {
      expect(formatSpecialtyForDisplay('General Medicine')).toBe('');
    });

    it('should return empty string for empty or null specialty', () => {
      expect(formatSpecialtyForDisplay('')).toBe('');
      expect(formatSpecialtyForDisplay(null)).toBe('');
      expect(formatSpecialtyForDisplay(undefined)).toBe('');
    });

    it('should return the specialty for non-General Medicine specialties', () => {
      expect(formatSpecialtyForDisplay('Oncologist')).toBe('Oncologist');
      expect(formatSpecialtyForDisplay('Cardiologist')).toBe('Cardiologist');
      expect(formatSpecialtyForDisplay('Other: Pediatric Surgeon')).toBe('Other: Pediatric Surgeon');
    });

    it('should handle whitespace in "General Medicine"', () => {
      expect(formatSpecialtyForDisplay(' General Medicine ')).toBe('');
      expect(formatSpecialtyForDisplay('  General Medicine  ')).toBe('');
    });
  });

  describe('getSpecialtyDisplayText', () => {
    it('should return fallback for "General Medicine"', () => {
      expect(getSpecialtyDisplayText('General Medicine')).toBe('Unknown Specialty');
      expect(getSpecialtyDisplayText('General Medicine', 'No Specialty')).toBe('No Specialty');
    });

    it('should return the specialty for non-General Medicine specialties', () => {
      expect(getSpecialtyDisplayText('Oncologist')).toBe('Oncologist');
      expect(getSpecialtyDisplayText('Cardiologist', 'Fallback')).toBe('Cardiologist');
    });

    it('should return fallback for empty specialty', () => {
      expect(getSpecialtyDisplayText('')).toBe('Unknown Specialty');
      expect(getSpecialtyDisplayText(null, 'Custom Fallback')).toBe('Custom Fallback');
    });
  });
});