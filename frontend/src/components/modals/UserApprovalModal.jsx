import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Label } from '../ui/label';
import { X, User, Shield, Users, Stethoscope } from 'lucide-react';

const UserApprovalModal = ({ 
  isOpen, 
  onClose, 
  onApprove, 
  user, 
  isSubmitting = false 
}) => {
  const [selectedRole, setSelectedRole] = useState('');

  if (!isOpen || !user) return null;

  const handleApprove = () => {
    if (!selectedRole) {
      return;
    }
    onApprove(user.user_id, selectedRole);
  };

  const availableRoles = [
    {
      value: 'ZonalBusinessManager',
      label: 'Zonal Business Manager (ZBM)',
      description: 'Regional management and form review',
      icon: <Users className="w-4 h-4" />
    },
    {
      value: 'SalesPerson',
      label: 'Area Business Manager (ABM)',
      description: 'Form creation and submission',
      icon: <User className="w-4 h-4" />
    }
  ];

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            Approve User & Assign Role
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            disabled={isSubmitting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-6">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h4 className="font-medium text-gray-900 mb-2">User Details</h4>
            <p className="text-sm text-gray-600 mb-1">
              <strong>Name:</strong> {user.name}
            </p>
            <p className="text-sm text-gray-600 mb-1">
              <strong>Email:</strong> {user.email}
            </p>
            <p className="text-sm text-gray-600">
              <strong>Requested:</strong> {new Date(user.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="mb-6">
          <Label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
            Assign Role <span className="text-red-500">*</span>
          </Label>
          <Select value={selectedRole} onValueChange={setSelectedRole} required>
            <SelectTrigger className="bg-white border-gray-300">
              <SelectValue placeholder="Select a role for this user" />
            </SelectTrigger>
            <SelectContent className="bg-white border border-gray-200 shadow-lg">
              {availableRoles.map((role) => (
                <SelectItem key={role.value} value={role.value}>
                  <div className="flex items-center gap-2">
                    {role.icon}
                    <div>
                      <div className="font-medium">{role.label}</div>
                      <div className="text-xs text-gray-500">{role.description}</div>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {selectedRole && (
            <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-md">
              <p className="text-sm text-green-800">
                <strong>Selected:</strong> {availableRoles.find(r => r.value === selectedRole)?.label}
              </p>
              <p className="text-xs text-green-600 mt-1">
                {availableRoles.find(r => r.value === selectedRole)?.description}
              </p>
            </div>
          )}
        </div>

        <div className="bg-yellow-50 p-3 rounded-md border border-yellow-200 mb-6">
          <p className="text-sm text-yellow-800">
            <strong>Note:</strong> Medical Advisor and SuperAdmin roles are not available for assignment 
            as they are single-user roles managed separately.
          </p>
        </div>

        <div className="flex justify-end space-x-3">
          <Button
            onClick={onClose}
            variant="outline"
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleApprove}
            disabled={isSubmitting || !selectedRole}
            className="bg-green-600 hover:bg-green-700"
          >
            {isSubmitting ? 'Approving...' : 'Approve & Assign Role'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default UserApprovalModal;