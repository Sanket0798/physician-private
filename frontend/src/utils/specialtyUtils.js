/**
 * Utility functions for handling physician specialty display
 */

/**
 * Formats specialty for display - hides "General Medicine" and shows other specialties
 * @param {string} specialty - The specialty string
 * @returns {string} - Empty string for "General Medicine", original specialty for others
 */
export const formatSpecialtyForDisplay = (specialty) => {
  if (!specialty || specialty.trim() === '' || specialty.trim() === 'General Medicine') {
    return '';
  }
  return specialty;
};

/**
 * Gets display text for specialty with fallback
 * @param {string} specialty - The specialty string
 * @param {string} fallback - Fallback text (default: 'Unknown Specialty')
 * @returns {string} - Formatted specialty or fallback
 */
export const getSpecialtyDisplayText = (specialty, fallback = 'Unknown Specialty') => {
  const formattedSpecialty = formatSpecialtyForDisplay(specialty);
  return formattedSpecialty || fallback;
};