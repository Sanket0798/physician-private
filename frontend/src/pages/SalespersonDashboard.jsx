import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { HospitalRequestModal } from '../components/modals/HospitalRequestModal';
import { PhysicianRequestModal } from '../components/modals/PhysicianRequestModal';
import toast from 'react-hot-toast';
import {
  Plus,
  Building2,
  UserPlus,
  FileText,
  Users,
  Hospital,
  Calendar,
  LogOut,
  CheckCircle,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import { useDebounceClick } from '../hooks/useDebounce';
import { formatSpecialtyForDisplay } from '../utils/specialtyUtils';

export default function SalespersonDashboard() {
  const navigate = useNavigate();
  const { user, loading, logout } = useAuth();
  const [dashboardData, setDashboardData] = useState({
    submittedSurveys: [],
    draftSurveys: [],
    totalPhysicians: 0,
    totalHospitals: 0,
    totalSurveys: 0,
  });

  const [requests, setRequests] = useState({
    hospitalRequests: [],
    physicianRequests: [],
  });

  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [showHospitalModal, setShowHospitalModal] = useState(false);
  const [showPhysicianModal, setShowPhysicianModal] = useState(false);

  useEffect(() => {
    // ProtectedRoute already handles authentication and role checking
    // Just load the data when component mounts
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const [hospitalRes, physicianRes, surveyRes] = await Promise.all([
        api.get("/hospitals/all"),
        api.get("/physicians/all"),
        api.get("/surveyForms/all"),
      ]);

      // Handle backend response format
      const hospitalReqs = hospitalRes.data.success ? hospitalRes.data.data : hospitalRes.data;
      const physicianReqs = physicianRes.data.success ? physicianRes.data.data : physicianRes.data;
      const surveyData = surveyRes.data.success ? surveyRes.data.data : surveyRes.data;

      setRequests({
        hospitalRequests: hospitalReqs,
        physicianRequests: physicianReqs,
      });

      // Group surveys by form_id and combine hospitals
      const groupSurveysByFormId = (surveys) => {
        const grouped = {};
        surveys.forEach(survey => {
          if (!grouped[survey.form_id]) {
            grouped[survey.form_id] = {
              ...survey,
              hospitals: [survey.hospital],
              surveyIds: [survey.id]
            };
          } else {
            grouped[survey.form_id].hospitals.push(survey.hospital);
            grouped[survey.form_id].surveyIds.push(survey.id);
          }
        });
        return Object.values(grouped);
      };

      // Update dashboard data with grouped survey information
      // Include all submitted statuses from the new workflow
      const submittedStatuses = ['submitted', 'submitted_to_zbm', 'under_zbm_review', 'zbm_approved', 'submitted_to_ma', 'under_ma_review', 'final_approved', 'rejected_by_zbm', 'rejected_by_ma'];
      const submittedSurveys = groupSurveysByFormId(surveyData.filter(survey => submittedStatuses.includes(survey.status)))
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)); // Sort by created_at descending (latest first)

      const draftSurveys = groupSurveysByFormId(surveyData.filter(survey => survey.status === 'draft'))
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)); // Sort by created_at descending (latest first)

      setDashboardData({
        submittedSurveys,
        draftSurveys,
        totalPhysicians: physicianReqs.length,
        totalHospitals: hospitalReqs.length,
        totalSurveys: surveyData.length,
      });
    } catch (error) {
      console.error("Failed to load requests", error);
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || "An error occurred while loading requests");
    }
  };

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

  const handleHospitalRequestOriginal = async (hospitalData) => {
    try {
      const response = await api.post("/hospitals/create", hospitalData);

      // Handle backend response format
      const message = response.data.message || "Hospital request submitted successfully";
      toast.success(message);
      loadRequests();
    } catch (error) {
      console.error("Failed to submit hospital request", error);
      const errorMessage = error.response?.data?.error?.message ||
        error.response?.data?.message ||
        "An error occurred while submitting the hospital request";
      toast.error(errorMessage);
      throw error; // Re-throw to handle in modal
    }
  };

  const { onClick: handleHospitalRequest } = useDebounceClick(handleHospitalRequestOriginal, 300);

  const handlePhysicianRequestOriginal = async (physicianData) => {
    try {
      const response = await api.post("/physicians/create", physicianData);

      // Handle backend response format
      const message = response.data.message || "Physician request submitted successfully";
      toast.success(message);
      loadRequests();
    } catch (error) {
      console.error("Failed to submit physician request", error);
      const errorMessage = error.response?.data?.error?.message ||
        error.response?.data?.message ||
        "An error occurred while submitting the physician request";
      toast.error(errorMessage);
      throw error; // Re-throw to handle in modal
    }
  };

  const { onClick: handlePhysicianRequest } = useDebounceClick(handlePhysicianRequestOriginal, 300);

  const handleAddNewSurveyOriginal = async () => {
    try {
      // Check if there are active physicians and hospitals available
      const [physiciansRes, hospitalsRes] = await Promise.all([
        api.get('/physicians/active'),
        api.get('/hospitals/active')
      ]);

      const physicians = physiciansRes.data.success ? physiciansRes.data.data : physiciansRes.data;
      const hospitals = hospitalsRes.data.success ? hospitalsRes.data.data : hospitalsRes.data;

      // The /active endpoints already return only active items
      if (physicians.length === 0 || hospitals.length === 0) {
        toast.error('Please ensure there are active physicians and hospitals available before creating a survey.');
        return;
      }

      // Just navigate to form page - don't create survey yet
      toast.success('Opening new survey form...');
      navigate('/form');
    } catch (error) {
      console.error('Error checking available data:', error);
      toast.error('Failed to check available physicians and hospitals.');
    }
  };

  const { onClick: handleAddNewSurvey } = useDebounceClick(handleAddNewSurveyOriginal, 300);

  const handleEditDraftSurveyOriginal = (formId) => {
    toast.success('Opening draft survey for editing...');
    navigate(`/form?formId=${formId}`);
  };

  const { onClick: handleEditDraftSurvey } = useDebounceClick(handleEditDraftSurveyOriginal, 200);

  const showNotificationMessage = (message) => {
    setNotificationMessage(message);
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 4000);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  // ProtectedRoute handles loading and authentication, so we can assume user exists here

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {showNotification && (
          <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              {notificationMessage}
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Salesperson Dashboard
            </h1>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">
              Welcome back, {user.name}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 transition-colors duration-200"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <Card
            className="cursor-pointer hover:shadow-lg transition-shadow bg-gradient-to-r from-blue-500 to-blue-600 text-white"
            onClick={handleAddNewSurvey}
          >
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Plus className="w-8 h-8" />
                <div>
                  <h3 className="font-semibold text-lg">Add New Survey</h3>
                  <p className="text-blue-100 text-sm">
                    Create a new physician survey
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:shadow-lg transition-shadow bg-gradient-to-r from-green-500 to-green-600 text-white"
            onClick={() => setShowHospitalModal(true)}
          >
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Building2 className="w-8 h-8" />
                <div>
                  <h3 className="font-semibold text-lg">
                    Request New Hospital
                  </h3>
                  <p className="text-green-100 text-sm">
                    Add hospital to database
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:shadow-lg transition-shadow bg-gradient-to-r from-purple-500 to-purple-600 text-white"
            onClick={() => setShowPhysicianModal(true)}
          >
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <UserPlus className="w-8 h-8" />
                <div>
                  <h3 className="font-semibold text-lg">
                    Request New Physician
                  </h3>
                  <p className="text-purple-100 text-sm">
                    Add physician to database
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Submitted Surveys Table */}
        <Card className="bg-white shadow-sm border-0 mb-8">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl font-semibold text-gray-900">
              Submitted Surveys (Total Survey Counts: {dashboardData.submittedSurveys.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="sticky top-0 bg-white z-10">
                  <tr className="border-b border-gray-200">
                    <th className="text-center py-3 px-4 font-medium text-gray-600 text-sm uppercase tracking-wider">
                      Physician
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-gray-600 text-sm uppercase tracking-wider">
                      Hospital(s)
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-gray-600 text-sm uppercase tracking-wider">
                      Form ID
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-gray-600 text-sm uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-gray-600 text-sm uppercase tracking-wider">
                      Created At
                    </th>
                  </tr>
                </thead>
              </table>
              {/* Scrollable tbody container - shows 5 rows initially */}
              <div className="max-h-96 overflow-y-auto">
                <table className="min-w-full text-sm">
                  <tbody className="divide-y divide-gray-200">
                    {dashboardData.submittedSurveys.length > 0 ? (
                      dashboardData.submittedSurveys.map((survey) => (
                        <tr
                          key={survey.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="py-4 px-4">
                            <div className="flex flex-col">
                              <span className="font-medium text-gray-900">
                                {survey.physician?.name || 'Unknown Physician'}
                              </span>
                              {formatSpecialtyForDisplay(survey.specialty) && (
                                <span className="text-sm text-gray-500">
                                  {formatSpecialtyForDisplay(survey.specialty)}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="text-sm text-gray-900">
                              {survey.hospitals?.map(h => h?.name || 'Unknown Hospital').join(', ') || 'Unknown Hospital'}
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center text-sm text-gray-900">
                              <FileText className="w-4 h-4 mr-2 text-gray-400" />
                              {survey.form_id}
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex justify-center">
                              <Badge 
                                className={
                                  survey.status === 'final_approved' ? 'bg-green-100 text-green-800 border-green-200' :
                                  survey.status === 'zbm_approved' || survey.status === 'submitted_to_ma' || survey.status === 'under_ma_review' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                                  survey.status === 'submitted_to_zbm' || survey.status === 'under_zbm_review' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                  survey.status === 'rejected_by_zbm' || survey.status === 'rejected_by_ma' ? 'bg-red-100 text-red-800 border-red-200' :
                                  'bg-gray-100 text-gray-800 border-gray-200'
                                }
                              >
                                {survey.status === 'submitted_to_zbm' ? 'Pending ZBM Review' :
                                 survey.status === 'under_zbm_review' ? 'Under ZBM Review' :
                                 survey.status === 'zbm_approved' ? 'ZBM Approved' :
                                 survey.status === 'submitted_to_ma' ? 'Pending MA Review' :
                                 survey.status === 'under_ma_review' ? 'Under MA Review' :
                                 survey.status === 'final_approved' ? 'Final Approved' :
                                 survey.status === 'rejected_by_zbm' ? 'Rejected by ZBM' :
                                 survey.status === 'rejected_by_ma' ? 'Rejected by MA' :
                                 survey.status === 'submitted' ? 'Submitted' :
                                 survey.status}
                              </Badge>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center text-sm text-gray-900">
                              <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                              {new Date(survey.created_at).toLocaleString(
                                'en-GB',
                                {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                }
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-12 text-center text-gray-500"
                        >
                          <div className="flex flex-col items-center">
                            <FileText className="w-12 h-12 text-gray-300 mb-4" />
                            <p className="text-lg font-medium">
                              No surveys submitted yet
                            </p>
                            <p className="text-sm">
                              Click "Add New Survey" to get started
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Draft Surveys Table */}
        <Card className="bg-white shadow-sm border-0 mb-8">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl font-semibold text-gray-900">
              Draft Surveys
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm uppercase tracking-wider">
                      Physician
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-gray-600 text-sm uppercase tracking-wider">
                      Hospital(s)
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-gray-600 text-sm uppercase tracking-wider">
                      Form ID
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-gray-600 text-sm uppercase tracking-wider">
                      Created At
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-gray-600 text-sm uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {dashboardData.draftSurveys.length > 0 ? (
                    dashboardData.draftSurveys.map((survey) => (
                      <tr
                        key={survey.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="py-4 px-4">
                          <div className="flex flex-col">
                            <span className="font-medium text-gray-900">
                              {survey.physician?.name || 'Unknown Physician'}
                            </span>
                            {formatSpecialtyForDisplay(survey.specialty) && (
                              <span className="text-sm text-gray-500">
                                {formatSpecialtyForDisplay(survey.specialty)}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <div className="text-sm text-gray-900">
                            {survey.hospitals?.map(h => h?.name || 'Unknown Hospital').join(', ') || 'Unknown Hospital'}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <div className="flex items-center justify-center text-sm text-gray-900">
                            <FileText className="w-4 h-4 mr-2 text-gray-400" />
                            {survey.form_id}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <div className="flex items-center justify-center text-sm text-gray-900">
                            <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                            {new Date(survey.created_at).toLocaleString(
                              'en-GB',
                              {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              }
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <Button
                            onClick={() => handleEditDraftSurvey(survey.form_id)}
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                          >
                            Edit Draft
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-12 text-center text-gray-500"
                      >
                        <div className="flex flex-col items-center">
                          <FileText className="w-12 h-12 text-gray-300 mb-4" />
                          <p className="text-lg font-medium">
                            No Draft surveys yet
                          </p>
                          <p className="text-sm">
                            Save a survey as draft to see it here
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* My Hospital Requests */}
        {requests.hospitalRequests.length > 0 && (
          <Card className="bg-white shadow-sm border-0 mb-8">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600" />
                My Hospital Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {requests.hospitalRequests.map((request) => (
                  <div
                    key={request.hospital_id}
                    className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Building2 className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-gray-900">
                          {request.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          {request.city}, {request.state}
                        </p>
                        <p className="text-xs text-gray-500">
                          Requested on {formatDate(request.created_at)}
                        </p>
                      </div>
                    </div>
                    <Badge
                      className={request.isActive ? 'bg-green-100 text-green-800 border-green-200' : 'bg-yellow-100 text-yellow-800 border-yellow-200'}
                    >
                      {request.isActive ? 'Approved' : 'Pending'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* My Physician Requests */}
        {requests.physicianRequests.length > 0 && (
          <Card className="bg-white shadow-sm border-0 mb-8">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-purple-600" />
                My Physician Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {requests.physicianRequests.map((request) => (
                  <div
                    key={request.physician_id}
                    className="flex items-center justify-between p-4 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <UserPlus className="w-5 h-5 text-purple-600" />
                      <div>
                        <p className="font-medium text-gray-900">
                          {request.name}
                        </p>
                        {formatSpecialtyForDisplay(request.specialty) && (
                          <p className="text-sm text-gray-600">
                            {formatSpecialtyForDisplay(request.specialty)}
                          </p>
                        )}
                        <p className="text-xs text-gray-500">
                          Requested on {formatDate(request.created_at)}
                        </p>
                      </div>
                    </div>
                    <Badge
                      className={request.isActive ? 'bg-green-100 text-green-800 border-green-200' : 'bg-yellow-100 text-yellow-800 border-yellow-200'}
                    >
                      {request.isActive ? 'Approved' : 'Pending'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Modals */}
        <HospitalRequestModal
          isOpen={showHospitalModal}
          onClose={() => setShowHospitalModal(false)}
          onSubmit={handleHospitalRequest}
        />

        <PhysicianRequestModal
          isOpen={showPhysicianModal}
          onClose={() => setShowPhysicianModal(false)}
          onSubmit={handlePhysicianRequest}
        />
      </div>
    </div>
  );
}
