import React from 'react';
import { Navigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import LandingHeader from '@/components/landing/LandingHeader';
import LandingHero from '@/components/landing/LandingHero';
import LandingModules from '@/components/landing/LandingModules';
import LandingRoles from '@/components/landing/LandingRoles';
import LandingFlow from '@/components/landing/LandingFlow';
import LandingAccess from '@/components/landing/LandingAccess';
import LandingFooter from '@/components/landing/LandingFooter';

export default function Landing() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const handleLogin = () => base44.auth.redirectToLogin('/dashboard');

  if (!isLoadingAuth && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-background font-inter">
      <LandingHeader onLogin={handleLogin} />
      <main>
        <LandingHero onLogin={handleLogin} />
        <LandingModules />
        <LandingRoles />
        <LandingFlow />
        <LandingAccess onLogin={handleLogin} />
      </main>
      <LandingFooter onLogin={handleLogin} />
    </div>
  );
}