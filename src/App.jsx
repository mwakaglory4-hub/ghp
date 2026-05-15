import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './pages/public/HomePage'
import LoginPage from './pages/auth/LoginPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import CoordinatorDashboard from './pages/coordinator/CoordinatorDashboard'
import MedicalDashboard from './pages/medical/MedicalDashboard'
import AdminProjects from './pages/admin/AdminProjects'
import AddEditProject from './pages/admin/AddEditProject'
import ProjectDetail from './pages/admin/ProjectDetail'
import UserManagement from './pages/admin/UserManagement'
import CitizenFeedback from './pages/admin/CitizenFeedback'
import Notifications from './pages/admin/Notifications'
import FacilityNeeds from './pages/admin/FacilityNeeds'
import Reports from './pages/admin/Reports'
import UpdateProgress from './pages/coordinator/UpdateProgress'
import MyProjects from './pages/coordinator/MyProjects'
import CoordinatorNotifications from './pages/coordinator/CoordinatorNotifications'
import ProgressHistory from './pages/coordinator/ProgressHistory'
import MyFacilityProjects from './pages/medical/FacilityProjects'
import SubmitNeed from './pages/medical/SubmitFacilityNeeds'
import MySubmittedNeeds from './pages/medical/SubmittedNeeds'
import MedicalNotifications from './pages/medical/MedicalNotifications'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/coordinator/dashboard" element={<CoordinatorDashboard />} />
        <Route path="/medical/dashboard" element={<MedicalDashboard />} />
        <Route path="/admin/projects" element={<AdminProjects />} />
        <Route path="/admin/projects/add" element={<AddEditProject />} />
        <Route path="/admin/projects/:id/edit" element={<AddEditProject />} />
        <Route path="/admin/projects/:id" element={<ProjectDetail />} />
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/admin/feedback" element={<CitizenFeedback />} />
        <Route path="/admin/notifications" element={<Notifications />} />
        <Route path="/admin/facility-needs" element={<FacilityNeeds />} />
        <Route path="/admin/reports" element={<Reports />} />
        <Route path="/coordinator/projects" element={<MyProjects />} />
        <Route path="/coordinator/update-progress" element={<UpdateProgress />} />
        <Route path="/coordinator/progress-history" element={<ProgressHistory />} />
        <Route path="/coordinator/notifications" element={<CoordinatorNotifications />} />
        <Route path="/medical/projects" element={<MyFacilityProjects />} />
        <Route path="/medical/submit-need" element={<SubmitNeed />} />
        <Route path="/medical/needs-status" element={<MySubmittedNeeds />} />
        <Route path="/medical/notifications" element={<MedicalNotifications />} />


      </Routes>


    </BrowserRouter>
  );
}
export default App;