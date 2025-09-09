import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./index.css";
import AuthPage from "./pages/AuthPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import FormPage from "./pages/FormPage.jsx";
import SalespersonDashboard from "./pages/SalespersonDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AnalyticsPage from "./pages/AnalyticsPage.jsx";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.jsx";
import ResetPasswordPage from "./pages/ResetPasswordPage.jsx";
import TestGuidelinesPage from "./pages/TestGuidelinesPage.jsx";
import ZonalManager1Dashboard from "./pages/ZonalManager1Dashboard.jsx";
import ZonalManager2Dashboard from "./pages/ZonalManager2Dashboard.jsx";
import ZBMDashboard from "./pages/ZBMDashboard.jsx";
import MedicalAdvisorDashboard from "./pages/MedicalAdvisorDashboard.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { Toaster } from 'react-hot-toast';
import InterceptorTest from "./components/InterceptorTest.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <Router>
    <AuthProvider>
      <Toaster />
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/" element={<AuthPage />} />
        {/* <Route path="/dashboard" element={<DashboardPage />} /> */}
        <Route path="/form" element={
          <ProtectedRoute roles={["SalesPerson"]}>
            <FormPage />
          </ProtectedRoute>
        } />
        <Route
          path="/salesperson"
          element={
            <ProtectedRoute roles={["SalesPerson"]}>
              <SalespersonDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute roles={["SuperAdmin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/analytics" element={<ProtectedRoute roles={["SuperAdmin"]}><AnalyticsPage /></ProtectedRoute>} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/test-guidelines" element={<TestGuidelinesPage />} />
        <Route path="/test-interceptor" element={<InterceptorTest />} />
        <Route
          path="/zm1/dashboard"
          element={
            <ProtectedRoute roles={["ZONAL_MANAGER_1"]}>
              <ZonalManager1Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/zm2/dashboard"
          element={
            <ProtectedRoute roles={["ZONAL_MANAGER_2"]}>
              <ZonalManager2Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/zbm/dashboard"
          element={
            <ProtectedRoute roles={["ZonalBusinessManager"]}>
              <ZBMDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ma/dashboard"
          element={
            <ProtectedRoute roles={["MedicalAdvisor"]}>
              <MedicalAdvisorDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </AuthProvider>
  </Router>
);
