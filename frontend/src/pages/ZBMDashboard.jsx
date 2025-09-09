import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import api from '../api/axios';
import { FORM_STATUS, STATUS_DISPLAY_NAMES, STATUS_COLORS } from '../constants/roles';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useDebounceClick } from '../hooks/useDebounce';
import {
    LogOut,
    FileText,
    CheckCircle,
    XCircle,
    Clock,
    Users
} from 'lucide-react';

const ZBMDashboard = () => {
    const { user, logout } = useAuth();
    const [pendingForms, setPendingForms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedForm, setSelectedForm] = useState(null);
    const [reviewAction, setReviewAction] = useState('');
    const [reviewComments, setReviewComments] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Logout handler
    const handleLogoutOriginal = async () => {
        try {
            await logout();
            toast.success('Logged out successfully');
        } catch (error) {
            console.error('Logout failed', error);
            toast.error('Logout failed');
        }
    };

    const { onClick: handleLogout } = useDebounceClick(handleLogoutOriginal, 200);

    useEffect(() => {
        fetchPendingForms();
    }, []);

    const fetchPendingForms = async () => {
        try {
            setLoading(true);
            console.log('Fetching pending forms for ZBM...');
            const response = await api.get('/survey-workflow/zbm-pending');

            if (response.data.success) {
                console.log('Fetched pending forms:', response.data.data);
                setPendingForms(response.data.data);
            } else {
                console.error('Failed to fetch pending forms:', response.data);
                toast.error('Failed to fetch pending forms');
            }
        } catch (error) {
            console.error('Error fetching pending forms:', error);
            toast.error(`Error fetching pending forms: ${error.response?.data?.error?.message || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleReviewForm = async (formId, action, comments) => {
        try {
            setSubmitting(true);
            console.log(`Submitting ${action} for form ${formId} with comments:`, comments);

            const response = await api.post(`/survey-workflow/zbm-review/${formId}`, {
                action,
                comments
            });

            if (response.data.success) {
                toast.success(`Form ${action}d successfully`);
                setSelectedForm(null);
                setReviewAction('');
                setReviewComments('');
                
                // Force refresh the pending forms list
                console.log('Refreshing pending forms after successful review...');
                await fetchPendingForms();
            } else {
                console.error(`Failed to ${action} form:`, response.data);
                toast.error(`Failed to ${action} form: ${response.data.error?.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error(`Error ${action}ing form:`, error);
            const errorMessage = error.response?.data?.error?.message || error.message;
            toast.error(`Error ${action}ing form: ${errorMessage}`);
        } finally {
            setSubmitting(false);
        }
    };

    const openReviewModal = (form, action) => {
        setSelectedForm(form);
        setReviewAction(action);
        setReviewComments('');
    };

    const submitReview = () => {
        if (!selectedForm || !reviewAction) return;

        if (reviewAction === 'reject' && !reviewComments.trim()) {
            toast.error('Comments are required when rejecting a form');
            return;
        }

        handleReviewForm(selectedForm.form_id, reviewAction, reviewComments);
    };



    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                            ZBM Dashboard
                        </h1>
                        <p className="text-gray-600 mt-1">Welcome back, {user?.name}</p>
                        <p className="text-sm text-gray-500">Role: Zonal Business Manager • Pending Reviews: {pendingForms.length}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            onClick={fetchPendingForms}
                            variant="outline"
                            disabled={loading}
                            className="flex items-center gap-2"
                        >
                            <FileText className="w-4 h-4" />
                            {loading ? 'Refreshing...' : 'Refresh'}
                        </Button>
                        <Button
                            onClick={handleLogout}
                            variant="outline"
                            className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 transition-colors"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </Button>
                    </div>
                </div>
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <FileText className="w-8 h-8 text-blue-600" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-500">Pending Reviews</p>
                                    <p className="text-2xl font-bold text-gray-900">{pendingForms.length}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <CheckCircle className="w-8 h-8 text-green-600" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-500">Forms Submitted</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {pendingForms.filter(f => f.status === FORM_STATUS.SUBMITTED_TO_ZBM).length}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <Clock className="w-8 h-8 text-yellow-600" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-500">Under Review</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {pendingForms.filter(f => f.status === FORM_STATUS.UNDER_ZBM_REVIEW).length}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Pending Forms Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="w-5 h-5" />
                            Forms Pending Review
                        </CardTitle>
                        <p className="text-sm text-gray-500">
                            Survey forms submitted by your assigned Area Business Managers
                        </p>
                    </CardHeader>
                    <CardContent>

                        {pendingForms.length === 0 ? (
                            <div className="text-center py-12">
                                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No pending forms</h3>
                                <p className="text-gray-500 mb-4">All forms from your assigned ABMs have been reviewed.</p>
                                <Button 
                                    onClick={fetchPendingForms} 
                                    variant="outline"
                                    disabled={loading}
                                >
                                    {loading ? 'Refreshing...' : 'Refresh'}
                                </Button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Form ID
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Submitted By
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Physician
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Hospital
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Submitted Date
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {pendingForms.map((form) => (
                                            <tr key={form.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    #{form.form_id}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {form.user.name}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    <div>
                                                        <div className="font-medium">{form.physician.name}</div>
                                                        <div className="text-gray-500">{form.physician.specialty}</div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    <div>
                                                        <div className="font-medium">{form.hospital.name}</div>
                                                        <div className="text-gray-500">{form.hospital.city}, {form.hospital.state}</div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <Badge variant="secondary" className={STATUS_COLORS[form.status]}>
                                                        {STATUS_DISPLAY_NAMES[form.status]}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {new Date(form.created_at).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                                    <Button
                                                        onClick={() => openReviewModal(form, 'approve')}
                                                        variant="outline"
                                                        size="sm"
                                                        className="text-green-600 hover:text-green-700 border-green-200 hover:bg-green-50"
                                                        disabled={submitting}
                                                    >
                                                        <CheckCircle className="w-4 h-4 mr-1" />
                                                        Approve
                                                    </Button>
                                                    <Button
                                                        onClick={() => openReviewModal(form, 'reject')}
                                                        variant="outline"
                                                        size="sm"
                                                        className="text-red-600 hover:text-red-700 border-red-200 hover:bg-red-50"
                                                        disabled={submitting}
                                                    >
                                                        <XCircle className="w-4 h-4 mr-1" />
                                                        Reject
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Review Modal */}
            {selectedForm && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">
                                {reviewAction === 'approve' ? 'Approve' : 'Reject'} Form #{selectedForm.form_id}
                            </h3>

                            <div className="mb-4">
                                <p className="text-sm text-gray-600 mb-2">
                                    <strong>Submitted by:</strong> {selectedForm.user.name}
                                </p>
                                <p className="text-sm text-gray-600 mb-2">
                                    <strong>Physician:</strong> {selectedForm.physician.name}
                                </p>
                                <p className="text-sm text-gray-600 mb-4">
                                    <strong>Hospital:</strong> {selectedForm.hospital.name}
                                </p>
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Comments {reviewAction === 'reject' && <span className="text-red-500">*</span>}
                                </label>
                                <textarea
                                    value={reviewComments}
                                    onChange={(e) => setReviewComments(e.target.value)}
                                    rows={4}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder={reviewAction === 'approve' ? 'Optional comments...' : 'Please provide reason for rejection...'}
                                />
                            </div>

                            <div className="flex justify-end space-x-3">
                                <Button
                                    onClick={() => setSelectedForm(null)}
                                    variant="outline"
                                    disabled={submitting}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={submitReview}
                                    disabled={submitting || (reviewAction === 'reject' && !reviewComments.trim())}
                                    className={reviewAction === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
                                >
                                    {submitting ? 'Processing...' : (reviewAction === 'approve' ? 'Approve' : 'Reject')}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ZBMDashboard;