import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/modal';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Edit, Stethoscope, ShieldCheck, User, PlusCircle } from 'lucide-react';
import * as RadioGroup from "@radix-ui/react-radio-group";
import { useDebounceSubmit } from '../../hooks/useDebounce';

export const PhysicianEditModal = ({ isOpen, onClose, onSubmit, physician }) => {
  const [formData, setFormData] = useState({
    name: '',
    specialty: '',
    otherSpecialty: '',
    email: '',
    phone: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Populate form when physician data is provided
  useEffect(() => {
    if (physician && isOpen) {
      // Handle specialty parsing for "Other:" prefix
      let specialty = physician.specialty || '';
      let otherSpecialty = '';
      
      if (specialty.startsWith('Other:')) {
        otherSpecialty = specialty.replace('Other:', '').trim();
        specialty = 'Other';
      }

      setFormData({
        name: physician.name || '',
        specialty: specialty,
        otherSpecialty: otherSpecialty,
        email: physician.email || '',
        phone: physician.phone || ''
      });
    }
  }, [physician, isOpen]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Name is required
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
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    try {
      // Prepare data for submission
      const submitData = {
        ...formData,
        specialty: formData.specialty === 'Other' ? `Other: ${formData.otherSpecialty}` : formData.specialty || 'General Medicine'
      };
      
      await onSubmit(physician.physician_id, submitData);
      onClose();
    } catch (error) {
      console.error('Error updating physician:', error);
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
      title="Edit Physician"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Edit className="w-5 h-5 text-purple-600" />
          <p className="text-sm text-gray-600">
            Update the physician details below.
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
              Select the most appropriate specialization
            </p>
          </Label>
          
          <RadioGroup.Root
            className="flex flex-col gap-3"
            value={formData.specialty}
            onValueChange={(value) => handleChange('specialty', value)}
          >
            <RadioGroup.Item
              value="Hematologist"
              className="flex items-center gap-2 p-3 border rounded-md cursor-pointer hover:bg-gray-50 transition"
            >
              <RadioGroup.Indicator className="w-4 h-4 rounded-full border border-gray-400 flex items-center justify-center">
                <div className="w-2 h-2 bg-black rounded-full" />
              </RadioGroup.Indicator>
              <Stethoscope className="w-5 h-5 text-indigo-600" />
              <span>Hematologist</span>
            </RadioGroup.Item>

            <RadioGroup.Item
              value="Oncologist"
              className="flex items-center gap-2 p-3 border rounded-md cursor-pointer hover:bg-gray-50 transition"
            >
              <RadioGroup.Indicator className="w-4 h-4 rounded-full border border-gray-400 flex items-center justify-center">
                <div className="w-2 h-2 bg-black rounded-full" />
              </RadioGroup.Indicator>
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <span>Oncologist</span>
            </RadioGroup.Item>

            <RadioGroup.Item
              value="Pediatric Onco"
              className="flex items-center gap-2 p-3 border rounded-md cursor-pointer hover:bg-gray-50 transition"
            >
              <RadioGroup.Indicator className="w-4 h-4 rounded-full border border-gray-400 flex items-center justify-center">
                <div className="w-2 h-2 bg-black rounded-full" />
              </RadioGroup.Indicator>
              <User className="w-5 h-5 text-indigo-600" />
              <span>Pediatric Onco</span>
            </RadioGroup.Item>

            <RadioGroup.Item
              value="Other"
              className="flex items-center gap-2 p-3 border rounded-md cursor-pointer hover:bg-gray-50 transition"
            >
              <RadioGroup.Indicator className="w-4 h-4 rounded-full border border-gray-400 flex items-center justify-center">
                <div className="w-2 h-2 bg-black rounded-full" />
              </RadioGroup.Indicator>
              <PlusCircle className="w-5 h-5 text-indigo-600" />
              <span>Other (please specify)</span>
            </RadioGroup.Item>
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
            {isSubmitting ? 'Updating...' : 'Update Physician'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};