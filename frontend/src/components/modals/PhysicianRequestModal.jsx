import React, { useState } from 'react';
import { Modal } from '../ui/modal';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { UserPlus, Stethoscope, ShieldCheck, User, PlusCircle } from 'lucide-react';
import * as RadioGroup from "@radix-ui/react-radio-group";
import { MEDICAL_SPECIALTIES } from '../../constants/specialties';
import { useDebounceSubmit } from '../../hooks/useDebounce';

export const PhysicianRequestModal = ({ isOpen, onClose, onSubmit, suggestedName = '' }) => {
  const [formData, setFormData] = useState({
    name: '',
    specialty: '',
    otherSpecialty: '',
    email: '',
    phone: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pre-populate name field when suggestedName is provided
  React.useEffect(() => {
    if (suggestedName && isOpen) {
      setFormData(prev => ({ ...prev, name: suggestedName }));
    }
  }, [suggestedName, isOpen]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Only name is required
    if (!formData.name.trim()) newErrors.name = 'Physician name is required';
    
    // Optional field validations
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    if (formData.phone && !/^[\+]?[1-9][\d]{0,15}$/.test(formData.phone)) {
      newErrors.phone = 'Invalid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitOriginal = async (e) => {
    e.preventDefault();
    console.log("PhysicianRequestModal - handleSubmit called");
    
    if (!validateForm()) {
      console.log("PhysicianRequestModal - Form validation failed");
      return;
    }
    
    console.log("PhysicianRequestModal - Form validation passed, submitting...");
    setIsSubmitting(true);
    try {
      // Prepare data for submission
      const submitData = {
        ...formData,
        specialty: formData.specialty === 'Other' ? `Other: ${formData.otherSpecialty}` : formData.specialty
      };
      
      console.log("PhysicianRequestModal - Calling onSubmit with data:", submitData);
      await onSubmit(submitData);
      
      console.log("PhysicianRequestModal - onSubmit completed, resetting form");
      // Reset form
      setFormData({
        name: '',
        specialty: '',
        otherSpecialty: '',
        email: '',
        phone: ''
      });
      onClose();
    } catch (error) {
      console.error('PhysicianRequestModal - Error submitting physician request:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = useDebounceSubmit(handleSubmitOriginal, 300);

  const handleClose = () => {
    setFormData({
      name: '',
      specialty: '',
      otherSpecialty: '',
      email: '',
      phone: ''
    });
    setErrors({});
    onClose();
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose} 
      title="Request New Physician"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <UserPlus className="w-5 h-5 text-purple-600" />
          <p className="text-sm text-gray-600">
            Fill in the physician details to submit a request for approval.
          </p>
        </div>

        <div>
          <Label htmlFor="name">Physician Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Enter physician name (e.g., Dr. John Smith)"
            className={errors.name ? 'border-red-500' : ''}
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
        </div>

        <div>
          <Label className="text-sm font-medium block mb-3">
            Specialty
            <p className="text-xs text-gray-500 mt-1">
              Select the most appropriate specialization (optional)
            </p>
          </Label>
          
          <RadioGroup.Root
            className="flex flex-col gap-3"
            value={formData.specialty}
            onValueChange={(value) => handleChange('specialty', value)}
          >
            {MEDICAL_SPECIALTIES.map((specialty) => {
              const IconComponent = specialty.icon === 'Stethoscope' ? Stethoscope :
                                  specialty.icon === 'ShieldCheck' ? ShieldCheck :
                                  specialty.icon === 'User' ? User : PlusCircle;
              
              return (
                <RadioGroup.Item
                  key={specialty.value}
                  value={specialty.value}
                  className="flex items-center gap-2 p-3 border rounded-md cursor-pointer hover:bg-gray-50 transition"
                >
                  <RadioGroup.Indicator className="w-4 h-4 rounded-full border border-gray-400 flex items-center justify-center">
                    <div className="w-2 h-2 bg-black rounded-full" />
                  </RadioGroup.Indicator>
                  <IconComponent className="w-5 h-5 text-indigo-600" />
                  <span>{specialty.label}</span>
                </RadioGroup.Item>
              );
            })}
          </RadioGroup.Root>

          {/* Show input field when "Other" is selected */}
          {formData.specialty === "Other" && (
            <div className="mt-3">
              <Input
                placeholder="Please specify the specialty..."
                value={formData.otherSpecialty}
                onChange={(e) => handleChange('otherSpecialty', e.target.value)}
                className="w-full"
              />
            </div>
          )}

          {errors.specialty && <p className="text-red-500 text-sm mt-1">{errors.specialty}</p>}
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="Enter email address"
            className={errors.email ? 'border-red-500' : ''}
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
        </div>

        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder="Enter phone number"
            className={errors.phone ? 'border-red-500' : ''}
          />
          {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};