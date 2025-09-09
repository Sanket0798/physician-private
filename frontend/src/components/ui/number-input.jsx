import * as React from "react";
import { Input } from "./input";
import { sanitizeNumberInput, handleNumberInputChange } from "../../lib/utils";

const NumberInput = React.forwardRef(({ 
  value, 
  onChange, 
  onBlur,
  className, 
  placeholder,
  min,
  max,
  register,
  name,
  ...props 
}, ref) => {
  const [internalValue, setInternalValue] = React.useState(value || '');
  const [previousValue, setPreviousValue] = React.useState('');

  // Prevent wheel events on focused number inputs
  React.useEffect(() => {
    const handleWheel = (event) => {
      // Check if the focused element is this number input
      if (
        document.activeElement &&
        document.activeElement.type === 'number' &&
        document.activeElement === event.target
      ) {
        event.preventDefault();
      }
    };

    // Add event listener with passive: false to allow preventDefault
    document.addEventListener('wheel', handleWheel, { passive: false });

    // Cleanup function to remove event listener
    return () => {
      document.removeEventListener('wheel', handleWheel);
    };
  }, []);

  // Handle input changes with sanitization
  const handleInputChange = (event) => {
    const newValue = event.target.value;
    const sanitizedValue = handleNumberInputChange(newValue, previousValue);
    
    setPreviousValue(internalValue);
    setInternalValue(sanitizedValue);
    
    // Call the onChange prop if provided
    if (onChange) {
      // Create a synthetic event with the sanitized value
      const syntheticEvent = {
        ...event,
        target: {
          ...event.target,
          value: sanitizedValue
        }
      };
      onChange(syntheticEvent);
    }
  };

  // Handle blur events with final sanitization
  const handleInputBlur = (event) => {
    const finalValue = sanitizeNumberInput(event.target.value);
    setInternalValue(finalValue);
    
    if (onBlur) {
      const syntheticEvent = {
        ...event,
        target: {
          ...event.target,
          value: finalValue
        }
      };
      onBlur(syntheticEvent);
    }
  };

  // If using react-hook-form register, we need to handle it differently
  if (register && name) {
    const { onChange: registerOnChange, onBlur: registerOnBlur, ...registerProps } = register(name, {
      valueAsNumber: true,
      setValueAs: (value) => {
        const sanitized = sanitizeNumberInput(String(value || ''));
        return sanitized === '' ? undefined : parseInt(sanitized, 10);
      }
    });

    return (
      <Input
        type="number"
        className={className}
        placeholder={placeholder}
        min={min}
        max={max}
        ref={ref}
        onChange={(event) => {
          const newValue = event.target.value;
          const sanitizedValue = handleNumberInputChange(newValue, previousValue);
          
          setPreviousValue(internalValue);
          setInternalValue(sanitizedValue);
          
          // Update the event target value for react-hook-form
          event.target.value = sanitizedValue;
          registerOnChange(event);
        }}
        onBlur={(event) => {
          const finalValue = sanitizeNumberInput(event.target.value);
          event.target.value = finalValue;
          setInternalValue(finalValue);
          registerOnBlur(event);
        }}
        {...registerProps}
        {...props}
      />
    );
  }

  // Standard controlled component usage
  return (
    <Input
      type="number"
      value={internalValue}
      onChange={handleInputChange}
      onBlur={handleInputBlur}
      className={className}
      placeholder={placeholder}
      min={min}
      max={max}
      ref={ref}
      {...props}
    />
  );
});

NumberInput.displayName = "NumberInput";

export { NumberInput };