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
  onNavigateRoute,
  section = 'overview',
}) => {
  return (
    <AdminPortalLayout
      currentSection={section}
      onNavigateRoute={onNavigateRoute}
      onSwitchPortal={(portal) => {
        if (portal === 'USER') onNavigateRoute('/dashboard');
        else if (portal === 'AGENT') onNavigateRoute('/agent/dashboard');
        else onNavigateRoute('/admin/dashboard');
      }}
    />
  );
};
