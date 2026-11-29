import React from 'react';
import { AdminPortalLayout } from '../admin/AdminPortalLayout';
import { AuthUser } from '../../types';

interface AdminDashboardPageProps {
  currentUser?: AuthUser | null;
  onNavigateRoute: (path: string) => void;
  onLogout?: () => void;
  section?: string;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  currentUser,
  onNavigateRoute,
  onLogout,
  section = 'overview',
}) => {
  return (
    <AdminPortalLayout
      currentUser={currentUser}
      currentSection={section}
      onNavigateRoute={onNavigateRoute}
      onLogout={onLogout}
      onSwitchPortal={(portal) => {
        if (portal === 'USER') onNavigateRoute('/dashboard');
        else if (portal === 'AGENT') onNavigateRoute('/agent/dashboard');
        else onNavigateRoute('/admin/dashboard');
      }}
    />
  );
};
