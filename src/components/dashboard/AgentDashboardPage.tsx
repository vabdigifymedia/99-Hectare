import React from 'react';
import { AgentPortalLayout } from '../agent/AgentPortalLayout';
import { AuthUser } from '../../types';

interface AgentDashboardPageProps {
  currentUser?: AuthUser | null;
  onNavigateRoute: (path: string) => void;
  onLogout?: () => void;
  onOpenListProperty?: () => void;
  section?: string;
}

export const AgentDashboardPage: React.FC<AgentDashboardPageProps> = ({
  currentUser,
  onNavigateRoute,
  onLogout,
  section = 'overview',
}) => {
  return (
    <AgentPortalLayout
      currentUser={currentUser}
      currentSection={section}
      onNavigateRoute={onNavigateRoute}
      onLogout={onLogout}
      onSwitchPortal={(portal) => {
        if (portal === 'USER') onNavigateRoute('/dashboard');
        else if (portal === 'ADMIN') onNavigateRoute('/admin/dashboard');
        else onNavigateRoute('/agent/dashboard');
      }}
    />
  );
};
