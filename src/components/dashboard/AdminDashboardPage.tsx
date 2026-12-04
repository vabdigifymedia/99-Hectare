import React from 'react';
import { AdminPortalLayout } from '../admin/AdminPortalLayout';
import { AuthUser } from '../../types';

interface AdminDashboardPageProps {
  currentUser?: AuthUser | null;
  onNavigateRoute: (path: string) => void;
  onLogout?: () => void;
  section?: string;
  footer?: React.ReactNode;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  currentUser,
  onNavigateRoute,
  onLogout,
  section = 'overview',
  footer,
}) => {
  return (
    <AdminPortalLayout
      currentUser={currentUser}
      currentSection={section}
      onNavigateRoute={onNavigateRoute}
      onLogout={onLogout}
      footer={footer}
    />
  );
};
