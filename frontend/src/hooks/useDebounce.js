import { useCallback, useRef, useEffect } from 'react';

/**
 * Custom hook for debouncing function calls
 * @param {Function} callback - The function to debounce
 * @param {number} delay - Delay in milliseconds (default: 300ms)
 * @param {Array} deps - Dependencies array for useCallback
 * @returns {Function} - Debounced function
 */
export const useDebounce = (callback, delay = 300, deps = []) => {
  const timeoutRef = useRef(null);

  // Create debounced function
  const debouncedCallback = useCallback((...args) => {
    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout
    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  }, [callback, delay, ...deps]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Return both debounced function and cancel function
  return {
    debouncedCallback,
    cancel: () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    }
  };
};

/**
 * Hook for debouncing button clicks specifically
 * @param {Function} onClick - Click handler function
 * @param {number} delay - Delay in milliseconds (default: 300ms)
 * @param {boolean} disabled - Whether the button is disabled
 * @returns {Object} - Object with debounced click handler and loading state
 */
export const useDebounceClick = (onClick, delay = 300, disabled = false) => {
  const timeoutRef = useRef(null);
  const isProcessingRef = useRef(false);

  const debouncedClick = useCallback((event) => {
    // Prevent default if needed
    if (event && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }

    // Don't process if disabled or already processing
    if (disabled || isProcessingRef.current) {
      return;
    }

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set processing state
    isProcessingRef.current = true;

    // Set new timeout
    timeoutRef.current = setTimeout(async () => {
      try {
        await onClick(event);
      } catch (error) {
        console.error('Debounced click handler error:', error);
      } finally {
        isProcessingRef.current = false;
      }
    }, delay);
  }, [onClick, delay, disabled]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      isProcessingRef.current = false;
    };
  }, []);

  return {
    onClick: debouncedClick,
    isProcessing: isProcessingRef.current,
    cancel: () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      isProcessingRef.current = false;
    }
  };
};

/**
 * Hook for debouncing form submissions
 * @param {Function} onSubmit - Submit handler function
 * @param {number} delay - Delay in milliseconds (default: 300ms)
 * @returns {Function} - Debounced submit handler
 */
export const useDebounceSubmit = (onSubmit, delay = 300) => {
  const timeoutRef = useRef(null);
  const isSubmittingRef = useRef(false);

  const debouncedSubmit = useCallback(async (event) => {
    // Prevent default form submission
    if (event && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }

    // Don't submit if already submitting
    if (isSubmittingRef.current) {
      return;
    }

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set submitting state
    isSubmittingRef.current = true;

    // Set new timeout
    timeoutRef.current = setTimeout(async () => {
      try {
        await onSubmit(event);
      } catch (error) {
        console.error('Debounced submit handler error:', error);
      } finally {
        isSubmittingRef.current = false;
      }
    }, delay);
  }, [onSubmit, delay]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      isSubmittingRef.current = false;
    };
  }, []);

  return debouncedSubmit;
};