import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import AdminLayout from '../components/layout/AdminLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';

// Public pages
import Home from '../pages/Home';
import About from '../pages/About';
import Services from '../pages/Services';
import Requirements from '../pages/Requirements';
import Fees from '../pages/Fees';
import Application from '../pages/Application';
import Tracking from '../pages/Tracking';
import ZoningMapPage from '../pages/ZoningMapPage';
import Announcements from '../pages/Announcements';
import Contact from '../pages/Contact';
import NotFound from '../pages/NotFound';

// Admin pages
import AdminLogin from '../admin/AdminLogin';
import Dashboard from '../admin/Dashboard';
import Applications from '../admin/Applications';
import ApplicationReview from '../admin/ApplicationReview';
import ServicesManagement from '../admin/ServicesManagement';
import RequirementsManagement from '../admin/RequirementsManagement';
import FeeManagement from '../admin/FeeManagement';
import AnnouncementsManagement from '../admin/AnnouncementsManagement';
import UsersManagement from '../admin/UsersManagement';
import CertificateGenerator from '../admin/CertificateGenerator';
import FeeComputationPrint from '../admin/FeeComputationPrint';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <LoadingSpinner label="Verifying staff session..." size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

export default function AppRoutes() {
  return (
    <HashRouter>
      <Routes>
        {/* Public Portal Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/requirements" element={<Requirements />} />
          <Route path="/fees" element={<Fees />} />
          <Route path="/apply" element={<Application />} />
          <Route path="/track" element={<Tracking />} />
          <Route path="/zoning-map" element={<ZoningMapPage />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Admin Authentication */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected Admin Dashboard Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="applications" element={<Applications />} />
          <Route path="applications/:id" element={<ApplicationReview />} />
          <Route path="services" element={<ServicesManagement />} />
          <Route path="requirements" element={<RequirementsManagement />} />
          <Route path="fees" element={<FeeManagement />} />
          <Route path="announcements" element={<AnnouncementsManagement />} />
          <Route path="certificates" element={<CertificateGenerator />} />
          <Route path="fee-computation" element={<FeeComputationPrint />} />
          <Route path="users" element={<UsersManagement />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
