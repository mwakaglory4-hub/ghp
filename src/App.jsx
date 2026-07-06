import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

// ── PUBLIC ──────────────────────────────────────────────────
import HomePage from "./pages/public/HomePage";
import LoginPage from "./pages/auth/LoginPage_Real";

// ── FUNDER (MPYA) ───────────────────────────────────────────
// Kumbuka: Hakikisha path ya faili lako jipya la FunderDashboard ipo sahihi hapa chini.
// Kama uliweka kwenye folder la 'pages/public/', iache hivi hivi.
import FunderDashboard from "./pages/funder/FunderDashboard";

// ── ADMIN ───────────────────────────────────────────────────
import AdminDashboard from "./pages/admin/AdminDashboard_Real";
import AdminProjects from "./pages/admin/AdminProjects_Real";
import AddEditProject from "./pages/admin/AddEditProject_Real";
import ProjectDetail from "./pages/admin/ProjectDetail_Real";
import UserManagement from "./pages/admin/UserManagement_Real";
import FundersManagement from "./pages/admin/FundersManagement";
import CitizenFeedback from "./pages/admin/CitizenFeedback_Real";
import Notifications from "./pages/admin/Notifications_Real";
import FacilityNeeds from "./pages/admin/FacilityNeeds_Real";
import Reports from "./pages/admin/Reports_Real";

// ── COORDINATOR ─────────────────────────────────────────────
import CoordinatorDashboard from "./pages/coordinator/CoordinatorDashboard_Real";
import CoordinatorProjects from "./pages/coordinator/CoordinatorProjects_Real";
import UpdateProgress from "./pages/coordinator/UpdateProgress_Real";
import ProgressHistory from "./pages/coordinator/ProgressHistory_Real";
import CoordinatorNotifications from "./pages/coordinator/CoordinatorNotifications_Real";

// ── MEDICAL OFFICER ─────────────────────────────────────────
import MedicalDashboard from "./pages/medical/MedicalDashboard_Real";
import FacilityProjects from "./pages/medical/FacilityProjects_Real";
import SubmitFacilityNeed from "./pages/medical/SubmitFacilityNeed_Real";
import MySubmittedNeeds from "./pages/medical/MySubmittedNeeds_Real";
import MedicalNotifications from "./pages/medical/MedicalNotifications_Real";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ── PUBLIC ── */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* ── FUNDER ROUTE (IMEBADILISHWA) ── */}
        {/* Sasa hivi mtu akienda /funder/portal itafungua Dashboard Mpya uliyotengeneza */}
        <Route path="/funder/portal" element={<FunderDashboard />} />

        {/* ── ADMIN ── */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
        } />
        <Route path="/admin/projects" element={
          <ProtectedRoute role="admin"><AdminProjects /></ProtectedRoute>
        } />
        <Route path="/admin/projects/add" element={
          <ProtectedRoute role="admin"><AddEditProject /></ProtectedRoute>
        } />
        <Route path="/admin/projects/:id" element={
          <ProtectedRoute role="admin"><ProjectDetail /></ProtectedRoute>
        } />
        <Route path="/admin/projects/:id/edit" element={
          <ProtectedRoute role="admin"><AddEditProject /></ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute role="admin"><UserManagement /></ProtectedRoute>
        } />
        <Route path="/admin/funders" element={
          <FundersManagement />} />
        <Route path="/admin/feedback" element={
          <ProtectedRoute role="admin"><CitizenFeedback /></ProtectedRoute>
        } />
        <Route path="/admin/notifications" element={
          <ProtectedRoute role="admin"><Notifications /></ProtectedRoute>
        } />
        <Route path="/admin/facility-needs" element={
          <ProtectedRoute role="admin"><FacilityNeeds /></ProtectedRoute>
        } />
        <Route path="/admin/reports" element={
          <ProtectedRoute role="admin"><Reports /></ProtectedRoute>
        } />

        {/* ── COORDINATOR ── */}
        <Route path="/coordinator/dashboard" element={
          <ProtectedRoute role="coordinator"><CoordinatorDashboard /></ProtectedRoute>
        } />
        <Route path="/coordinator/projects" element={
          <ProtectedRoute role="coordinator"><CoordinatorProjects /></ProtectedRoute>
        } />
        <Route path="/coordinator/update-progress" element={
          <ProtectedRoute role="coordinator"><UpdateProgress /></ProtectedRoute>
        } />
        <Route path="/coordinator/progress-history" element={
          <ProtectedRoute role="coordinator"><ProgressHistory /></ProtectedRoute>
        } />
        <Route path="/coordinator/notifications" element={
          <ProtectedRoute role="coordinator"><CoordinatorNotifications /></ProtectedRoute>
        } />
        <Route path="/coordinator/profile" element={
          <ProtectedRoute role="coordinator"><CoordinatorDashboard /></ProtectedRoute>
        } />

        {/* ── MEDICAL OFFICER ── */}
        <Route path="/medical/dashboard" element={
          <ProtectedRoute role="medical_officer"><MedicalDashboard /></ProtectedRoute>
        } />
        <Route path="/medical/projects" element={
          <ProtectedRoute role="medical_officer"><FacilityProjects /></ProtectedRoute>
        } />
        <Route path="/medical/needs/submit" element={
          <ProtectedRoute role="medical_officer"><SubmitFacilityNeed /></ProtectedRoute>
        } />
        <Route path="/medical/needs" element={
          <ProtectedRoute role="medical_officer"><MySubmittedNeeds /></ProtectedRoute>
        } />
        <Route path="/medical/notifications" element={
          <ProtectedRoute role="medical_officer"><MedicalNotifications /></ProtectedRoute>
        } />

        {/* ── CATCH ALL ── */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;