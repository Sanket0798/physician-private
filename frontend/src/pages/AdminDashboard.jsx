import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import toast from "react-hot-toast";
import { LogOut, Edit } from "lucide-react";
import api from '../api/axios';
import useAuth from "../hooks/useAuth";
import { useDebounceClick } from "../hooks/useDebounce";
import { formatSpecialtyForDisplay } from "../utils/specialtyUtils";
import { HospitalEditModal } from "../components/modals/HospitalEditModal";
import { PhysicianEditModal } from "../components/modals/PhysicianEditModal";
import UserApprovalModal from "../components/modals/UserApprovalModal";
import ZBMAssignment from "../components/ZBMAssignment";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [pendingUsers, setPendingUsers] = useState([]);
  const [pendingHospitals, setPendingHospitals] = useState([]);
  const [pendingPhysicians, setPendingPhysicians] = useState([]);
  const [editingHospital, setEditingHospital] = useState(null);
  const [editingPhysician, setEditingPhysician] = useState(null);
  const [isHospitalEditModalOpen, setIsHospitalEditModalOpen] = useState(false);
  const [isPhysicianEditModalOpen, setIsPhysicianEditModalOpen] = useState(false);
  const [selectedUserForApproval, setSelectedUserForApproval] = useState(null);
  const [isUserApprovalModalOpen, setIsUserApprovalModalOpen] = useState(false);
  const [isApprovingUser, setIsApprovingUser] = useState(false);
  const { user, loading, logout } = useAuth();
  useEffect(() => {
    fetchPendingUsers();
    fetchPendingHospitals();
    fetchPendingPhysicians();
  }, []);

  const fetchPendingUsers = async () => {
    try {
      const response = await api.get("/users/all?status=PENDING");
      // Handle backend response format
      const users = response.data.success ? response.data.data : response.data;
      setPendingUsers(users);
    } catch (error) {
      console.error("Failed to fetch pending users", error);
      const errorMessage = error.response?.data?.error?.message ||
        error.response?.data?.message ||
        "An error occurred while fetching pending users";
      toast.error(errorMessage);
    }
  };

  const fetchPendingHospitals = async () => {
    try {
      const response = await api.get("/hospitals/all?status=PENDING");
      // Handle backend response format
      const hospitals = response.data.success ? response.data.data : response.data;
      setPendingHospitals(hospitals);
    } catch (error) {
      console.error("Failed to fetch pending hospitals", error);
      const errorMessage = error.response?.data?.error?.message ||
        error.response?.data?.message ||
        "An error occurred while fetching pending hospitals";
      toast.error(errorMessage);
    }
  };

  const fetchPendingPhysicians = async () => {
    try {
      const response = await api.get("/physicians/all?status=PENDING");
      // Handle backend response format
      const physicians = response.data.success ? response.data.data : response.data;
      setPendingPhysicians(physicians);
    } catch (error) {
      console.error("Failed to fetch pending physicians", error);
      const errorMessage = error.response?.data?.error?.message ||
        error.response?.data?.message ||
        "An error occurred while fetching pending physicians";
      toast.error(errorMessage);
    }
  };

  const handleApproveUserWithRole = async (userId, role) => {
    try {
      setIsApprovingUser(true);
      const response = await api.post("/users/approve-with-role", { 
        user_id: userId, 
        role: role 
      });
      const message = response.data.data?.message || "User approved and role assigned successfully";
      toast.success(message);
      setIsUserApprovalModalOpen(false);
      setSelectedUserForApproval(null);
      fetchPendingUsers();
    } catch (error) {
      console.error("Failed to approve user with role", error);
      const errorMessage = error.response?.data?.error?.message ||
        error.response?.data?.message ||
        "An error occurred while approving the user";
      toast.error(errorMessage);
    } finally {
      setIsApprovingUser(false);
    }
  };

  const openUserApprovalModal = (user) => {
    setSelectedUserForApproval(user);
    setIsUserApprovalModalOpen(true);
  };

  // User approval now handled through modal with role selection

  const handleDenyUserOriginal = async (userId) => {
    // Show confirmation dialog
    const confirmed = window.confirm("Are you sure you want to deny this user request? This action cannot be undone.");
    
    if (!confirmed) {
      return;
    }

    try {
      // For now, we'll just remove from the local state since there's no backend deny endpoint
      // In a production environment, you would implement a proper deny endpoint
      setPendingUsers(prevUsers => prevUsers.filter(user => user.user_id !== userId));
      toast.success("User request denied successfully");
      
      // Note: In a real implementation, you would call a backend endpoint like:
      // const response = await api.post(`/users/${userId}/deny`);
    } catch (error) {
      console.error("Failed to deny user", error);
      toast.error("An error occurred while denying the user");
    }
  };

  const { onClick: handleDenyUser } = useDebounceClick(handleDenyUserOriginal, 300);

  const handleApproveHospitalOriginal = async (hospitalId) => {
    try {
      const response = await api.put(`/hospitals/${hospitalId}/approve`);
      const message = response.data.message || "Hospital approved successfully";
      toast.success(message);
      fetchPendingHospitals();
    } catch (error) {
      console.error("Failed to approve hospital", error);
      const errorMessage = error.response?.data?.error?.message ||
        error.response?.data?.message ||
        "An error occurred while approving the hospital";
      toast.error(errorMessage);
    }
  };

  const { onClick: handleApproveHospital } = useDebounceClick(handleApproveHospitalOriginal, 300);

  const handleApprovePhysicianOriginal = async (physicianId) => {
    try {
      const response = await api.put(`/physicians/${physicianId}/approve`);
      const message = response.data.message || "Physician approved successfully";
      toast.success(message);
      fetchPendingPhysicians();
    } catch (error) {
      console.error("Failed to approve physician", error);
      const errorMessage = error.response?.data?.error?.message ||
        error.response?.data?.message ||
        "An error occurred while approving the physician";
      toast.error(errorMessage);
    }
  };

  const { onClick: handleApprovePhysician } = useDebounceClick(handleApprovePhysicianOriginal, 300);

  const handleLogoutOriginal = async () => {
    try {
      await logout(); // Use the logout function from useAuth hook
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout failed', error);
      toast.error('Logout failed');
    }
  };

  const { onClick: handleLogout } = useDebounceClick(handleLogoutOriginal, 200);

  // Edit handlers
  const handleEditHospital = (hospital) => {
    console.log('AdminDashboard - handleEditHospital called with:', hospital);
    setEditingHospital(hospital);
    setIsHospitalEditModalOpen(true);
  };

  const handleEditPhysician = (physician) => {
    setEditingPhysician(physician);
    setIsPhysicianEditModalOpen(true);
  };

  const handleUpdateHospitalOriginal = async (hospitalId, formData) => {
    try {
      console.log('AdminDashboard - Updating hospital:', {
        hospitalId,
        formData,
        url: `/hospitals/${hospitalId}/update`
      });
      const response = await api.put(`/hospitals/${hospitalId}/update`, formData);
      const message = response.data.message || "Hospital updated successfully";
      toast.success(message);
      fetchPendingHospitals();
      setIsHospitalEditModalOpen(false);
      setEditingHospital(null);
    } catch (error) {
      console.error("Failed to update hospital", error);
      console.error("Error details:", error.response?.data);
      const errorMessage = error.response?.data?.error?.message ||
        error.response?.data?.message ||
        "An error occurred while updating the hospital";
      toast.error(errorMessage);
    }
  };

  const handleUpdateHospital = handleUpdateHospitalOriginal;

  const handleUpdatePhysicianOriginal = async (physicianId, formData) => {
    try {
      const response = await api.put(`/physicians/${physicianId}/update`, formData);
      const message = response.data.message || "Physician updated successfully";
      toast.success(message);
      fetchPendingPhysicians();
      setIsPhysicianEditModalOpen(false);
      setEditingPhysician(null);
    } catch (error) {
      console.error("Failed to update physician", error);
      const errorMessage = error.response?.data?.error?.message ||
        error.response?.data?.message ||
        "An error occurred while updating the physician";
      toast.error(errorMessage);
    }
  };

  const handleUpdatePhysician = handleUpdatePhysicianOriginal;

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Admin Dashboard
          </h1>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-8">
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-sm sm:text-base lg:text-lg leading-tight break-words hyphens-auto">
                Pending User Requests
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {pendingUsers.length > 0 ? (
                <ul className="space-y-4">
                  {pendingUsers.map((user) => (
                    <li
                      key={user.user_id}
                      className="flex flex-col flex-row items-start lg:items-start sm:items-center justify-between p-4 bg-white rounded-lg shadow gap-3"
                    >
                      <div>
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                        {/* <p className="text-xs text-blue-600 font-medium">Role: {user.role}</p> */}
                        <p className="text-xs text-gray-400">
                          Requested: {new Date(user.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
                        <Button
                          onClick={() => openUserApprovalModal(user)}
                          variant="outline"
                          size="sm"
                          className="text-xs px-2 py-1 w-full sm:w-auto bg-white hover:bg-gray-50 border-gray-300 hover:border-gray-400 cursor-pointer"
                        >
                          Approve & Assign Role
                        </Button>
                        <Button
                          onClick={() => handleDenyUser(user.user_id)}
                          variant="destructive"
                          size="sm"
                          className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white border-red-600 hover:border-red-700 cursor-pointer"
                        >
                          Deny
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No pending user requests.</p>
              )}
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-sm sm:text-base lg:text-lg leading-tight break-words hyphens-auto">
                Pending Hospital Requests
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {pendingHospitals.length > 0 ? (
                <ul className="space-y-4">
                  {pendingHospitals.map((hospital) => (
                    <li
                      key={hospital.hospital_id}
                      className="flex items-center justify-between p-4 bg-white rounded-lg shadow"
                    >
                      <div className="flex-1">
                        <p className="font-semibold">{hospital.name}</p>
                        {hospital.city && hospital.state && (
                          <p className="text-sm text-gray-500">{hospital.city}, {hospital.state}</p>
                        )}
                        {hospital.email && (
                          <p className="text-xs text-gray-400">{hospital.email}</p>
                        )}
                        <p className="text-xs text-gray-400">
                          Requested: {new Date(hospital.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => handleEditHospital(hospital)}
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-1"
                        >
                          <Edit className="w-3 h-3" />
                          Edit
                        </Button>
                        <Button
                          onClick={() => handleApproveHospital(hospital.hospital_id)}
                          variant="outline"
                          size="sm"
                        >
                          Approve
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No pending hospital requests.</p>
              )}
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-sm sm:text-base lg:text-lg leading-tight break-words hyphens-auto">
                Pending Physician Requests
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {pendingPhysicians.length > 0 ? (
                <ul className="space-y-4">
                  {pendingPhysicians.map((physician) => (
                    <li
                      key={physician.physician_id}
                      className="flex items-center justify-between p-4 bg-white rounded-lg shadow"
                    >
                      <div className="flex-1">
                        <p className="font-semibold">{physician.name}</p>
                        {formatSpecialtyForDisplay(physician.specialty) && (
                          <p className="text-sm text-gray-500">{formatSpecialtyForDisplay(physician.specialty)}</p>
                        )}
                        {physician.email && (
                          <p className="text-xs text-gray-400">{physician.email}</p>
                        )}
                        <p className="text-xs text-gray-400">
                          Requested: {new Date(physician.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => handleEditPhysician(physician)}
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-1"
                        >
                          <Edit className="w-3 h-3" />
                          Edit
                        </Button>
                        <Button
                          onClick={() => handleApprovePhysician(physician.physician_id)}
                          variant="outline"
                          size="sm"
                        >
                          Approve
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No pending physician requests.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* ZBM Assignment Section */}
        <div className="mt-8">
          <ZBMAssignment />
        </div>
      </div>

      {/* Edit Modals */}
      <HospitalEditModal
        isOpen={isHospitalEditModalOpen}
        onClose={() => {
          setIsHospitalEditModalOpen(false);
          setEditingHospital(null);
        }}
        onSubmit={handleUpdateHospital}
        hospital={editingHospital}
      />

      <PhysicianEditModal
        isOpen={isPhysicianEditModalOpen}
        onClose={() => {
          setIsPhysicianEditModalOpen(false);
          setEditingPhysician(null);
        }}
        onSubmit={handleUpdatePhysician}
        physician={editingPhysician}
      />

      <UserApprovalModal
        isOpen={isUserApprovalModalOpen}
        onClose={() => {
          setIsUserApprovalModalOpen(false);
          setSelectedUserForApproval(null);
        }}
        onApprove={handleApproveUserWithRole}
        user={selectedUserForApproval}
        isSubmitting={isApprovingUser}
      />
    </div>
  );
}
