import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const ZBMAssignment = () => {
  const [abmUsers, setAbmUsers] = useState([]);
  const [zbmUsers, setZbmUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [selectedABM, setSelectedABM] = useState(null);
  const [selectedZBM, setSelectedZBM] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch ABM users with their current ZBM assignments
      const abmResponse = await api.get('/users/abm-zbm-assignments');
      
      // Fetch available ZBM users
      const zbmResponse = await api.get('/users/zbm-list');
      
      if (abmResponse.data.success && zbmResponse.data.success) {
        setAbmUsers(abmResponse.data.data);
        setZbmUsers(zbmResponse.data.data);
      } else {
        toast.error('Failed to fetch user data');
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Error fetching user data');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignZBM = async () => {
    if (!selectedABM || !selectedZBM) {
      toast.error('Please select both ABM and ZBM');
      return;
    }

    try {
      setAssigning(true);
      
      const response = await api.post('/users/assign-zbm', {
        abm_user_id: selectedABM.user_id,
        zbm_user_id: parseInt(selectedZBM)
      });

      if (response.data.success) {
        toast.success(`Successfully assigned ZBM to ${selectedABM.name}`);
        setSelectedABM(null);
        setSelectedZBM('');
        fetchData(); // Refresh the data
      } else {
        toast.error('Failed to assign ZBM');
      }
    } catch (error) {
      console.error('Error assigning ZBM:', error);
      toast.error(`Error assigning ZBM: ${error.response?.data?.error?.message || error.message}`);
    } finally {
      setAssigning(false);
    }
  };

  const openAssignModal = (abmUser) => {
    setSelectedABM(abmUser);
    setSelectedZBM(abmUser.assigned_zbm_id?.toString() || '');
  };

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">ZBM Assignment Management</h3>
        <p className="text-sm text-gray-500 mt-1">
          Assign Zonal Business Managers to Area Business Managers
        </p>
      </div>

      <div className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{abmUsers.length}</div>
            <div className="text-sm text-blue-600">Total ABMs</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {abmUsers.filter(abm => abm.assigned_zbm_id).length}
            </div>
            <div className="text-sm text-green-600">Assigned ABMs</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{zbmUsers.length}</div>
            <div className="text-sm text-purple-600">Available ZBMs</div>
          </div>
        </div>

        {/* ABM List */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Area Business Manager
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assigned ZBM
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {abmUsers.map((abm) => (
                <tr key={abm.user_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{abm.name}</div>
                    <div className="text-sm text-gray-500">{abm.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {abm.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {abm.assigned_zbm ? (
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {abm.assigned_zbm.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {abm.assigned_zbm.email}
                        </div>
                      </div>
                    ) : (
                      <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                        Not Assigned
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => openAssignModal(abm)}
                      className="text-blue-600 hover:text-blue-900 bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded-md transition-colors"
                    >
                      {abm.assigned_zbm ? 'Change ZBM' : 'Assign ZBM'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {abmUsers.length === 0 && (
          <div className="text-center py-8">
            <div className="text-gray-400 text-4xl mb-4">👥</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Area Business Managers</h3>
            <p className="text-gray-500">Create ABM users to manage ZBM assignments.</p>
          </div>
        )}
      </div>

      {/* Assignment Modal */}
      {selectedABM && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Assign ZBM to {selectedABM.name}
              </h3>
              
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>ABM:</strong> {selectedABM.name}
                </p>
                <p className="text-sm text-gray-600 mb-4">
                  <strong>Email:</strong> {selectedABM.email}
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Zonal Business Manager
                </label>
                <select
                  value={selectedZBM}
                  onChange={(e) => setSelectedZBM(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select ZBM...</option>
                  {zbmUsers.map((zbm) => (
                    <option key={zbm.user_id} value={zbm.user_id}>
                      {zbm.name} ({zbm.email})
                    </option>
                  ))}
                </select>
              </div>

              {selectedABM.assigned_zbm && (
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-sm text-yellow-800">
                    <strong>Current ZBM:</strong> {selectedABM.assigned_zbm.name}
                  </p>
                  <p className="text-xs text-yellow-600 mt-1">
                    Changing ZBM will notify both the ABM and the new ZBM.
                  </p>
                </div>
              )}

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setSelectedABM(null)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                  disabled={assigning}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAssignZBM}
                  disabled={assigning || !selectedZBM}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {assigning ? 'Assigning...' : 'Assign ZBM'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ZBMAssignment;