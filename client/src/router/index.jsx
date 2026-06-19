import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import ProtectedRoute from './ProtectedRoute';

import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import ClientsPage from '../pages/ClientsPage';
import ClientDetailPage from '../pages/ClientDetailPage';
import ProjectsPage from '../pages/ProjectsPage';
import ProjectDetailPage from '../pages/ProjectDetailPage';
import InvoicesPage from '../pages/InvoicesPage';
import InvoiceDetailPage from '../pages/InvoiceDetailPage';
import LeadsPage from '../pages/LeadsPage';
import CalendarPage from '../pages/CalendarPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import FilesPage from '../pages/FilesPage';
import SettingsPage from '../pages/SettingsPage';
import PortalLoginPage from '../pages/portal/PortalLoginPage';
import PortalDashboardPage from '../pages/portal/PortalDashboardPage';
import PortalProjectPage from '../pages/portal/PortalProjectPage';
import PortalInvoicePage from '../pages/portal/PortalInvoicePage';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/portal/login" element={<PortalLoginPage />} />
        <Route path="/portal" element={<ProtectedRoute roles={['client']}><PortalDashboardPage /></ProtectedRoute>} />
        <Route path="/portal/projects/:id" element={<ProtectedRoute roles={['client']}><PortalProjectPage /></ProtectedRoute>} />
        <Route path="/portal/invoices/:id" element={<ProtectedRoute roles={['client']}><PortalInvoicePage /></ProtectedRoute>} />

        <Route element={<ProtectedRoute roles={['freelancer', 'admin']}><AppShell /></ProtectedRoute>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/clients" element={<ClientsPage />} />
          <Route path="/clients/:id" element={<ClientDetailPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
          <Route path="/leads" element={<LeadsPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/files" element={<FilesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
