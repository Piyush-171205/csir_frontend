import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext.jsx';
import './test.js';

// Layout Components
import TopBar from './components/layout/TopBar';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';

// Page Components
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import DashboardPage from './pages/DashboardPage';
import ReportIssuePage from './pages/ReportIssuePage';
import MyIssuesPage from './pages/MyIssuesPage';
import TrackIssuePage from './pages/TrackIssuePage';
import ProfilePage from './pages/ProfilePage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import AppFeedbackPage from './pages/AppFeedbackPage';
import AppComplaintPage from './pages/AppComplaintPage';
import ContactPage from './pages/ContactPage';
import EmergencyPage from './pages/EmergencyPage';
import HelpPage from './pages/HelpPage';
import PrivacyPage from './pages/PrivacyPage';
import DisclaimerPage from './pages/DisclaimerPage';
import TermsPage from './pages/TermsPage';

// Authority Page Components
import AuthorityDashboardPage from './pages/authority/AuthorityDashboardPage';
import AuthorityComplaintsPage from './pages/authority/AuthorityComplaintsPage';
import AuthorityComplaintDetailPage from './pages/authority/AuthorityComplaintDetailPage';
import AuthorityNotificationsPage from './pages/authority/AuthorityNotificationsPage';
import AuthorityProfilePage from './pages/authority/AuthorityProfilePage';
import AuthorityChangePasswordPage from './pages/authority/AuthorityChangePasswordPage';
import DepartmentFeedbackPage from './pages/authority/DepartmentFeedbackPage';

// Admin Page Components
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminCitizensPage from './pages/admin/AdminCitizensPage';
import AdminOfficersPage from './pages/admin/AdminOfficersPage';
import AdminComplaintsPage from './pages/admin/AdminComplaintsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminNotificationsPage from './pages/admin/AdminNotificationsPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';
import AdminChangePasswordPage from './pages/admin/AdminChangePasswordPage';
import AdminAppComplaintsPage from './pages/admin/AdminAppComplaintsPage';
import AdminAppFeedbackPage from './pages/admin/AdminAppFeedbackPage';

// Mock Data
import { usersDB, complaintsDB, appComplaintsDB, appFeedbackDB } from './data/mockData';
import { securityQuestions, appComplaintTypes, severityLevels, ratingLabels } from './data/constants';
import { content } from './data/translations';

// Auth service
// import { getProfile, logoutUser } from './services/authService.js';

const App = () => {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('csir_language');
    return saved || 'english';
  });
  const [showSplash, setShowSplash] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authorityNotifications, setAuthorityNotifications] = useState([]);
  // eslint-disable-next-line no-unused-vars
  const [authorityUnreadCount, setAuthorityUnreadCount] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // Save language to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('csir_language', language);
  }, [language]);

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setAuthorityNotifications([]);
    setAuthorityUnreadCount(0);
  };

  const t = content[language];

  if (showSplash) {
    return (
      <div className="splash-screen">
        <div className="splash-content">
          <h1 className="splash-title">C.S.I.R.</h1>
          <p className="splash-subtitle">{t.fullName}</p>
        </div>
      </div>
    );
  }

  return (
    <LanguageProvider value={{ language, setLanguage, t }}>
      <Router>
        <div className="app">
          <TopBar 
            isLoggedIn={isLoggedIn} 
            t={t} 
            language={language}
            setLanguage={setLanguage}
          />
          <Header isLoggedIn={isLoggedIn} currentUser={currentUser} t={t} />

          <Routes>
            {/* Public Routes */}
            <Route path="/" element={
              !isLoggedIn ? (
                <HomePage t={t} />
              ) : (
                <Navigate to={
                  currentUser?.userType === 'citizen' ? '/dashboard' : 
                  currentUser?.userType === 'authority' ? '/authority/dashboard' : 
                  '/admin/dashboard'
                } />
              )
            } />

            <Route path="/login" element={
              !isLoggedIn ? (
                <LoginPage 
                  t={t} 
                  usersDB={usersDB} 
                  setIsLoggedIn={setIsLoggedIn} 
                  setCurrentUser={setCurrentUser} 
                />
              ) : (
                <Navigate to={
                  currentUser?.userType === 'citizen' ? '/dashboard' : 
                  currentUser?.userType === 'authority' ? '/authority/dashboard' : 
                  '/admin/dashboard'
                } />
              )
            } />

            <Route path="/register" element={
              !isLoggedIn ? (
                <RegisterPage 
                  t={t} 
                  usersDB={usersDB} 
                  securityQuestions={securityQuestions}
                />
              ) : (
                <Navigate to={
                  currentUser?.userType === 'citizen' ? '/dashboard' : 
                  currentUser?.userType === 'authority' ? '/authority/dashboard' : 
                  '/admin/dashboard'
                } />
              )
            } />

            <Route path="/forgot-password" element={
              !isLoggedIn ? (
                <ForgotPasswordPage t={t} />
              ) : (
                <Navigate to={
                  currentUser?.userType === 'citizen' ? '/dashboard' : 
                  currentUser?.userType === 'authority' ? '/authority/dashboard' : 
                  '/admin/dashboard'
                } />
              )
            } />

            {/* Public Info Pages */}
            <Route path="/app-feedback" element={
              <AppFeedbackPage 
                t={t} 
                appFeedbackDB={appFeedbackDB}
                ratingLabels={ratingLabels}
              />
            } />

            <Route path="/app-complaint" element={
              <AppComplaintPage 
                t={t} 
                appComplaintsDB={appComplaintsDB}
                appComplaintTypes={appComplaintTypes}
                severityLevels={severityLevels}
                currentUser={currentUser}
              />
            } />

            <Route path="/contact" element={<ContactPage t={t} />} />
            <Route path="/emergency" element={<EmergencyPage t={t} />} />
            <Route path="/help" element={<HelpPage t={t} />} />
            <Route path="/privacy" element={<PrivacyPage t={t} />} />
            <Route path="/disclaimer" element={<DisclaimerPage t={t} />} />
            <Route path="/terms" element={<TermsPage t={t} />} />

            {/* Protected Citizen Routes */}
            <Route path="/dashboard" element={
              isLoggedIn && currentUser?.userType === 'citizen' ? (
                <DashboardPage 
                  currentUser={currentUser} 
                  t={t} 
                  handleLogout={handleLogout}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/report-issue" element={
              isLoggedIn && currentUser?.userType === 'citizen' ? (
                <ReportIssuePage 
                  currentUser={currentUser} 
                  t={t} 
                  complaintsDB={complaintsDB}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/my-issues" element={
              isLoggedIn && currentUser?.userType === 'citizen' ? (
                <MyIssuesPage 
                  currentUser={currentUser} 
                  t={t} 
                  complaintsDB={complaintsDB}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/track-issue/:id" element={
              isLoggedIn && currentUser?.userType === 'citizen' ? (
                <TrackIssuePage 
                  t={t} 
                  complaintsDB={complaintsDB}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/profile" element={
              isLoggedIn && currentUser?.userType === 'citizen' ? (
                <ProfilePage 
                  currentUser={currentUser} 
                  t={t} 
                  usersDB={usersDB}
                  handleLogout={handleLogout}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/change-password" element={
              isLoggedIn && currentUser?.userType === 'citizen' ? (
                <ChangePasswordPage t={t} />
              ) : (
                <Navigate to="/" />
              )
            } />

            {/* Authority Routes */}
            <Route path="/authority/dashboard" element={
              isLoggedIn && currentUser?.userType === 'authority' ? (
                <AuthorityDashboardPage
                  currentUser={currentUser}
                  t={t}
                  handleLogout={handleLogout}
                  complaintsDB={complaintsDB}
                  authorityNotifications={authorityNotifications}
                  setAuthorityNotifications={setAuthorityNotifications}
                  setAuthorityUnreadCount={setAuthorityUnreadCount}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/authority/complaints" element={
              isLoggedIn && currentUser?.userType === 'authority' ? (
                <AuthorityComplaintsPage
                  currentUser={currentUser}
                  t={t}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/authority/complaint/:id" element={
              isLoggedIn && currentUser?.userType === 'authority' ? (
                <AuthorityComplaintDetailPage
                  currentUser={currentUser}
                  t={t}
                  complaintsDB={complaintsDB}
                  setAuthorityNotifications={setAuthorityNotifications}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/authority/notifications" element={
              isLoggedIn && currentUser?.userType === 'authority' ? (
                <AuthorityNotificationsPage
                  currentUser={currentUser}
                  t={t}
                  authorityNotifications={authorityNotifications}
                  setAuthorityNotifications={setAuthorityNotifications}
                  setAuthorityUnreadCount={setAuthorityUnreadCount}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/authority/profile" element={
              isLoggedIn && currentUser?.userType === 'authority' ? (
                <AuthorityProfilePage
                  currentUser={currentUser}
                  t={t}
                  usersDB={usersDB}
                  handleLogout={handleLogout}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/authority/change-password" element={
              isLoggedIn && currentUser?.userType === 'authority' ? (
                <AuthorityChangePasswordPage
                  currentUser={currentUser}
                  t={t}
                  usersDB={usersDB}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/department-feedback/:department" element={
              <DepartmentFeedbackPage
                t={t}
              />
            } />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={
              isLoggedIn && currentUser?.userType === 'admin' ? (
                <AdminDashboardPage
                  currentUser={currentUser}
                  t={t}
                  handleLogout={handleLogout}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/admin/citizens" element={
              isLoggedIn && currentUser?.userType === 'admin' ? (
                <AdminCitizensPage t={t} />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/admin/officers" element={
              isLoggedIn && currentUser?.userType === 'admin' ? (
                <AdminOfficersPage t={t} />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/admin/complaints" element={
              isLoggedIn && currentUser?.userType === 'admin' ? (
                <AdminComplaintsPage t={t} />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/admin/categories" element={
              isLoggedIn && currentUser?.userType === 'admin' ? (
                <AdminCategoriesPage t={t} />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/admin/reports" element={
              isLoggedIn && currentUser?.userType === 'admin' ? (
                <AdminReportsPage t={t} />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/admin/notifications" element={
              isLoggedIn && currentUser?.userType === 'admin' ? (
                <AdminNotificationsPage t={t} />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/admin/profile" element={
              isLoggedIn && currentUser?.userType === 'admin' ? (
                <AdminProfilePage
                  currentUser={currentUser}
                  t={t}
                  usersDB={usersDB}
                  handleLogout={handleLogout}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/admin/change-password" element={
              isLoggedIn && currentUser?.userType === 'admin' ? (
                <AdminChangePasswordPage
                  currentUser={currentUser}
                  t={t}
                  usersDB={usersDB}
                />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/admin/app-complaints" element={
              isLoggedIn && currentUser?.userType === 'admin' ? (
                <AdminAppComplaintsPage t={t} />
              ) : (
                <Navigate to="/" />
              )
            } />

            <Route path="/admin/app-feedback" element={
              isLoggedIn && currentUser?.userType === 'admin' ? (
                <AdminAppFeedbackPage t={t} />
              ) : (
                <Navigate to="/" />
              )
            } />

            {/* Catch all route - redirect to home */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>

          {!isLoggedIn && window.location.pathname === '/' && (
            <Footer t={t} />
          )}
        </div>
      </Router>
    </LanguageProvider>
  );
};

export default App;