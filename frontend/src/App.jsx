import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ChangePassword from './pages/ChangePassword';
import ForgotPassword from './pages/ForgotPassword';
import StudentDashboard from './pages/StudentDashboard';
import TutorDashboard from './pages/TutorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Community from './pages/Community';
import PastQuestions from './pages/PastQuestions';
import AdminPastQuestions from './pages/AdminPastQuestions';
import AdminUsers from './pages/AdminUsers';
import TutorSessions from './pages/TutorSessions';
import TutorEarnings from './pages/TutorEarnings';
import TutorResources from './pages/TutorResources';
import StudentSessions from './pages/StudentSessions';
import StudentResources from './pages/StudentResources';
import FindTutor from './pages/FindTutor';
import TutorProfile from './pages/TutorProfile';
import UserProfile from './pages/UserProfile';
import VideoRoom from './pages/VideoRoom';
import MaintenancePage from './components/MaintenancePage';
import BannedPage from './pages/BannedPage';
import NotificationInbox from './pages/NotificationInbox';
import './App.css';

function App() {
  const [status, setStatus] = useState({ maintenance: false, config: null });
  const [loading, setLoading] = useState(true);
  const [banned, setBanned] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/status.php');
        const data = await response.json();
        setStatus(data);
        
        // Check ban status if user is logged in
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            const banResponse = await fetch(`http://localhost:8000/api/user/ban_status.php?user_id=${user.id}`);
            const banData = await banResponse.json();
            setBanned(banData.is_banned);
        }
      } catch (error) {
        console.error('Error checking system status:', error);
      } finally {
        setLoading(false);
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 5000); // Check every 5s
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div className="text-white text-center mt-5">Loading...</div>;

  // Show Maintenance Page if active and NOT accessing admin
  const isMaintenanceActive = status.maintenance;
  const isAdminPath = window.location.pathname.startsWith('/admin');

  if (isMaintenanceActive && !isAdminPath) {
    return <MaintenancePage message={status.config?.message} expectedEndTime={status.config?.expected_end_time} />;
  }
  
  // Show Banned Page if user is banned
  if (banned && window.location.pathname !== '/banned') {
      window.location.href = '/banned';
      return null;
  }

  return (
    <Router>
       {/* Maintenance Banner for Scheduled Maintenance */}
       {status.config?.enabled && !status.maintenance && !isAdminPath && (
        <div className="alert alert-warning text-center m-0 fw-bold rounded-0 fixed-top" style={{ zIndex: 9999 }}>
          <i className="fas fa-exclamation-triangle me-2"></i>
          System will undergo maintenance {status.config.target_time ? `at ${new Date(status.config.target_time).toLocaleString()}` : 'soon'}.
          {status.config.message && <span className="d-block small fw-normal">{status.config.message}</span>}
        </div>
      )}
      
      <div style={{ paddingTop: (status.config?.enabled && !status.maintenance && !isAdminPath) ? '60px' : '0' }}>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/banned" element={<BannedPage />} />
        <Route path="/notifications" element={<NotificationInbox />} />

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Protected Routes (Mocked for now) */}
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/sessions" element={<StudentSessions />} />
        <Route path="/student/resources" element={<StudentResources />} />
        <Route path="/student/tutors" element={<FindTutor />} />
        <Route path="/student/tutor/:id" element={<TutorProfile />} />
        <Route path="/student/past-questions" element={<PastQuestions />} />
        <Route path="/room/:roomId" element={<VideoRoom />} />
        <Route path="/profile" element={<UserProfile />} />
        <Route path="/tutor" element={<TutorDashboard />} />
        <Route path="/tutor/sessions" element={<TutorSessions />} />
        <Route path="/tutor/earnings" element={<TutorEarnings />} />
        <Route path="/tutor/resources" element={<TutorResources />} />
        <Route path="/tutor/past-questions" element={<PastQuestions />} />
        <Route path="/admin/*" element={<AdminDashboard />} />
        <Route path="/admin/past-questions" element={<AdminPastQuestions />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/community" element={<Community />} />
      </Routes>
      </div>
    </Router>
  );
}

export default App;
