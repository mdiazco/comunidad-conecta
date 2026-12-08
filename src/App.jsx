import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "@/components/ui/sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import SelectCompany from '@/pages/SelectCompany';

import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Mfa from '@/pages/Mfa';
import Landing from '@/pages/Landing';
import AppLayout from '@/components/layout/AppLayout';
import Dashboard from '@/pages/Dashboard';
import Communities from '@/pages/Communities';
import CommunityDetail from '@/pages/CommunityDetail';
import Tasks from '@/pages/Tasks';
import TaskDetail from '@/pages/TaskDetail';
import UsersManagement from '@/pages/UsersManagement';
import Notifications from '@/pages/Notifications';
import Settings from '@/pages/Settings';
import Suppliers from '@/pages/Suppliers';
import Maintenances from '@/pages/Maintenances';
import MaintenanceDetail from '@/pages/MaintenanceDetail';
import Providers from '@/pages/Providers';
import BuildingHealth from '@/pages/BuildingHealth';
import RolesManagement from '@/pages/RolesManagement';
import BudgetDashboard from '@/pages/BudgetDashboard';
import BudgetApproval from '@/pages/BudgetApproval';
import CommitteeMembers from '@/pages/CommitteeMembers';
import Leads from '@/pages/Leads';
import Plants from '@/pages/Plants';
import Assets from '@/pages/Assets';
import AssetDetail from '@/pages/AssetDetail';
import Inspections from '@/pages/Inspections';
import SpareParts from '@/pages/SpareParts';
import Reports from '@/pages/Reports';
import Documents from '@/pages/Documents';
import Procedures from '@/pages/Procedures';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-sm text-muted-foreground">Cargando VERTEX MAINTENANCE...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/mfa" element={<Mfa />} />
      <Route path="/" element={<Landing />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route path="/select-company" element={<SelectCompany />} />
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/plants" element={<Plants />} />
          <Route path="/assets" element={<Assets />} />
          <Route path="/assets/:id" element={<AssetDetail />} />
          <Route path="/inspections" element={<Inspections />} />
          <Route path="/spare-parts" element={<SpareParts />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/procedures" element={<Procedures />} />
          <Route path="/communities" element={<Communities />} />
          <Route path="/communities/:id" element={<CommunityDetail />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/tasks/:id" element={<TaskDetail />} />
          <Route path="/users" element={<UsersManagement />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/maintenances" element={<Maintenances />} />
          <Route path="/maintenances/:id" element={<MaintenanceDetail />} />
          <Route path="/providers" element={<Providers />} />
          <Route path="/building-health" element={<BuildingHealth />} />
          <Route path="/roles" element={<RolesManagement />} />
          <Route path="/budget-dashboard" element={<BudgetDashboard />} />
          <Route path="/budget-approval" element={<BudgetApproval />} />
          <Route path="/committee-members" element={<CommitteeMembers />} />
          <Route path="/leads" element={<Leads />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <SonnerToaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App