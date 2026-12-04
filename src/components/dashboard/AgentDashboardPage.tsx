import React from 'react';
import { AgentPortalLayout } from '../agent/AgentPortalLayout';
import { AuthUser } from '../../types';

interface AgentDashboardPageProps {
  currentUser?: AuthUser | null;
  onNavigateRoute: (path: string) => void;
  onLogout?: () => void;
  onOpenListProperty?: () => void;
  section?: string;
  footer?: React.ReactNode;
}

export const AgentDashboardPage: React.FC<AgentDashboardPageProps> = ({
  currentUser,
  onNavigateRoute,
  onLogout,
  section = 'overview',
  footer,
}) => {
  return (
    <AgentPortalLayout
      currentUser={currentUser}
      currentSection={section}
      onNavigateRoute={onNavigateRoute}
      onLogout={onLogout}
      footer={footer}
    />
  );
};
