import React from 'react';
import { UserDashboardLayout } from './UserDashboardLayout';
import { AuthUser } from '../../types';

interface UserDashboardPageProps {
  currentUser?: AuthUser | null;
  savedPropertyIds?: string[];
  onToggleSaveProperty?: (property: any) => void;
  onNavigateRoute: (path: string) => void;
  onLogout?: () => void;
  onOpenListProperty?: () => void;
  section?: string;
}

export const UserDashboardPage: React.FC<UserDashboardPageProps> = ({
  currentUser,
  onNavigateRoute,
  onLogout,
  section = 'overview',
}) => {
  return (
    <UserDashboardLayout
      currentSection={section}
      currentUser={currentUser}
      onLogout={onLogout}
      onNavigateRoute={onNavigateRoute}
    />
  );
};
