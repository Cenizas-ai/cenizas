import { lazy } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { PageLoader } from '../components/ui';
import { ToastProvider } from './components/ui';
import { useSeo } from '../hooks/useSeo';
import AdminLayout from './AdminLayout';
import { ForgotPassword, Login, ResetPassword } from './pages/Auth';
import { RESOURCES } from './resources';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const ResourceList = lazy(() => import('./pages/ResourceList'));
const ResourceEdit = lazy(() => import('./pages/ResourceEdit'));
const Submissions = lazy(() => import('./pages/Submissions'));
const MediaLibrary = lazy(() => import('./pages/MediaLibrary'));
const AdminProfile = lazy(() => import('./pages/AdminProfile'));
const Visitors = lazy(() => import('./pages/Audience').then((m) => ({ default: m.Visitors })));
const Conversations = lazy(() => import('./pages/Audience').then((m) => ({ default: m.Conversations })));
const ZenTest = lazy(() => import('./pages/ZenTest'));
const CompanyProfilePage = lazy(() => import('./pages/Singletons').then((m) => ({ default: m.CompanyProfilePage })));
const WebsiteSettingsPage = lazy(() => import('./pages/Singletons').then((m) => ({ default: m.WebsiteSettingsPage })));

function RequireAuth({ children }) {
  const { admin, checking } = useAuth();
  const location = useLocation();
  useSeo({ title: 'Admin', noindex: true });
  if (checking) return <PageLoader />;
  if (!admin) return <Navigate to="/admin/login" replace state={{ from: location.pathname + location.search }} />;
  return children;
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="login" element={<Login />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route element={<RequireAuth><AdminLayout /></RequireAuth>}>
            <Route index element={<Dashboard />} />
            <Route path="company" element={<CompanyProfilePage />} />
            <Route path="settings" element={<WebsiteSettingsPage />} />
            <Route path="visitors" element={<Visitors />} />
            <Route path="conversations" element={<Conversations />} />
            <Route path="media" element={<MediaLibrary />} />
            <Route path="profile" element={<AdminProfile />} />
            <Route path="enquiries" element={<Submissions kind="enquiries" key="enquiries" />} />
            <Route path="appointments" element={<Submissions kind="appointments" key="appointments" />} />
            <Route path="applications" element={<Submissions kind="applications" key="applications" />} />
            {Object.keys(RESOURCES).map((name) => (
              <Route key={name} path={name}>
                <Route index element={name === 'knowledge' ? <><ResourceList name={name} key={name} /><ZenTest /></> : <ResourceList name={name} key={name} />} />
                <Route path=":id" element={<ResourceEdit name={name} key={name} />} />
              </Route>
            ))}
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
