import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Sanitizes input value to whole positive numbers only
 * @param {string} value - The input value to sanitize
 * @returns {string} - Sanitized value containing only positive whole numbers
 */
export function sanitizeNumberInput(value) {
  if (!value || typeof value !== 'string') {
    return '';
  }

  // Remove all non-numeric characters except digits
  let sanitized = value.replace(/[^0-9]/g, '');
  
  // Remove leading zeros but keep single zero
  sanitized = sanitized.replace(/^0+/, '') || '0';
  
  // If empty after sanitization, return empty string
  if (sanitized === '0' && value !== '0') {
    return '';
  }
  
  return sanitized;
}

/**
 * Handles real-time input sanitization during typing
 * @param {string} value - The current input value
 * @param {string} previousValue - The previous input value
 * @returns {string} - Sanitized value for real-time input
 */
export function handleNumberInputChange(value, previousValue = '') {
  // Allow empty string for clearing input
  if (value === '') {
    return '';
  }
  
  // Sanitize the input
  const sanitized = sanitizeNumberInput(value);
  
  // If sanitization results in empty string but user typed something,
  // keep the previous valid value
  if (sanitized === '' && value !== '' && previousValue !== '') {
    return previousValue;
  }
  
  return sanitized;
}

/**
 * Converts negative numbers to positive and handles decimal conversion
 * @param {string|number} value - The value to convert
 * @returns {string} - Converted positive whole number as string
 */
export function convertToPositiveWhole(value) {
  if (!value && value !== 0) {
    return '';
  }
  
  // Convert to string for processing
  const stringValue = String(value);
  
  // Remove negative sign if present
  let processed = stringValue.replace(/^-/, '');
  
  // Handle decimal values - truncate to whole number
  if (processed.includes('.')) {
    processed = processed.split('.')[0];
  }
  
  // Sanitize to ensure only digits remain
  processed = processed.replace(/[^0-9]/g, '');
  
  // Remove leading zeros but keep single zero
  processed = processed.replace(/^0+/, '') || '0';
  
  return processed;
}

/**
 * Validates if a value is a valid positive whole number
 * @param {string|number} value - The value to validate
 * @returns {boolean} - True if valid positive whole number
 */
export function isValidPositiveWhole(value) {
  if (!value && value !== 0) {
    return false;
  }
  
  const stringValue = String(value);
  
  // Check if it's a positive whole number
  const numberRegex = /^[1-9]\d*$|^0$/;
  return numberRegex.test(stringValue);
}

/**
 * Sanitizes pasted content to positive whole numbers
 * @param {string} pastedValue - The pasted content
 * @returns {string} - Sanitized positive whole number
 */
export function sanitizePastedNumber(pastedValue) {
  if (!pastedValue) {
    return '';
  }
  
  // Convert pasted value to positive whole number
  const converted = convertToPositiveWhole(pastedValue);
  
  // Additional sanitization
  return sanitizeNumberInput(converted);
}
