import React, { useState, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { useCurrentUser } from '@/lib/useCurrentUser';
import { base44 } from '@/api/base44Client';
import { useRBAC } from '@/lib/useRBAC';
import ImpersonationBanner from '@/components/rbac/ImpersonationBanner';
import { CompanyProvider, useCompany } from '@/lib/CompanyContext';

export default function AppLayout() {
  return (
    <CompanyProvider>
      <AppLayoutContent />
    </CompanyProvider>
  );
}

function AppLayoutContent() {
  const { user, loading } = useCurrentUser();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const company = useCompany();

  const rbac = useRBAC(user);

  useEffect(() => {
    if (!user?.email) return;
    base44.entities.Notification.filter({ user_email: user.email, read: false })
      .then(n => setUnreadCount(n.length))
      .catch(() => {});
  }, [user?.email]);

  if (loading || rbac.loadingRoles || company.loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  // Multitenant: si el usuario tiene más de una empresa y no ha elegido, debe elegir.
  if (company.companies.length > 1 && !company.activeCompanyId) {
    return <Navigate to="/select-company" replace />;
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {rbac.isImpersonating && (
        <ImpersonationBanner
          impersonatedRole={rbac.impersonatedRole}
          onStop={rbac.stopImpersonation}
        />
      )}
      <div className="flex flex-1 relative overflow-hidden">
        <Sidebar
          user={user}
          rbac={rbac}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          unreadCount={unreadCount}
        />
        <div className="flex-1 flex flex-col min-w-0">
          <TopBar onMenuClick={() => setMobileOpen(true)} unreadCount={unreadCount} user={user} />
          <main className="flex-1 overflow-y-auto p-4 lg:p-7 bg-background">
            <Outlet context={{ user, unreadCount, setUnreadCount, rbac }} />
          </main>
        </div>
      </div>
    </div>
  );
}