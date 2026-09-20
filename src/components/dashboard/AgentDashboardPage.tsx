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
  onNavigateRoute,
  section = 'overview',
}) => {
  return (
    <AgentPortalLayout
      currentSection={section}
      onNavigateRoute={onNavigateRoute}
      onSwitchPortal={(portal) => {
        if (portal === 'USER') onNavigateRoute('/dashboard');
        else if (portal === 'ADMIN') onNavigateRoute('/admin/dashboard');
        else onNavigateRoute('/agent/dashboard');
      }}
    />
  );
};
