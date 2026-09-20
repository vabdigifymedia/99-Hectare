import React from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { EmptyState } from '../common/EmptyState';
import { Bell, CheckCircle2, Clock, Calendar, MessageSquare, ShieldAlert, Sparkles } from 'lucide-react';

interface UserNotificationsViewProps {
  onNavigateRoute: (route: string) => void;
}

export const UserNotificationsView: React.FC<UserNotificationsViewProps> = ({ onNavigateRoute }) => {
  const { state, store } = usePlatformStore();
  const currentUserId = state.currentUser?.id || 1;
  const notifications = state.notifications.filter((n) => n.user_id === currentUserId);

  const getIcon = (type: string) => {
    switch (type) {
      case 'SITE_VISIT':
        return Calendar;
      case 'INQUIRY':
        return MessageSquare;
      case 'LEAD_APPROVED':
        return Sparkles;
      case 'MODERATION':
        return ShieldAlert;
      default:
        return Bell;
    }
  };

  const handleNotificationClick = (n: any) => {
    if (!n.is_read) {
      store.markNotificationRead(n.id);
    }
    if (n.target_url) {
      onNavigateRoute(n.target_url);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" />
            <span>Notification Center ({notifications.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time alerts for visit updates, lead approvals, pricing changes, and saved searches.
          </p>
        </div>
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="All Caught Up!"
          description="You don't have any unread notifications or platform alerts at this time."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const Icon = getIcon(n.type);
            return (
              <div
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                className={`p-4 rounded-2xl border transition cursor-pointer flex items-start gap-3.5 ${
                  n.is_read
                    ? 'bg-white border-slate-200/80 hover:bg-slate-50'
                    : 'bg-blue-50/50 border-blue-200 hover:bg-blue-50'
                }`}
              >
                <div className={`p-2 rounded-xl shrink-0 ${n.is_read ? 'bg-slate-100 text-slate-500' : 'bg-blue-600 text-white'}`}>
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`text-xs ${n.is_read ? 'font-semibold text-slate-800' : 'font-bold text-slate-900'}`}>
                      {n.title}
                    </h3>
                    <span className="text-[10px] text-slate-400 whitespace-nowrap">
                      {new Date(n.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.body}</p>
                </div>

                {!n.is_read && (
                  <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-2" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
