import React, { useState, useEffect } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { MessageSquare, Calendar, User, Eye, X, Building2, Send } from 'lucide-react';
import { Inquiry } from '../../types/models';
import { inquiriesService, tokenStorage, ApiError } from '../../api';

interface UserInquiriesViewProps {
  onNavigateRoute: (route: string) => void;
  onExploreProperties?: () => void;
}

export const UserInquiriesView: React.FC<UserInquiriesViewProps> = ({ onNavigateRoute }) => {
  const [apiInquiries, setApiInquiries] = useState<Inquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!tokenStorage.getAccess()) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError('');
    inquiriesService
      .listMine()
      .then((res) => {
        if (res && Array.isArray(res.data)) {
          const mapped: Inquiry[] = res.data.map((item) => ({
            id: item.id,
            user_id: item.user_id,
            user_name: item.name || 'User',
            user_email: item.email || '',
            user_phone: item.phone || '',
            property_id: item.property_id || undefined,
            property_title: item.property?.title,
            project_id: item.project_id || undefined,
            agent_id: item.agent_id || undefined,
            agent_name: item.agent?.user?.full_name || item.agent?.agency_name || undefined,
            message: item.message || '',
            status: (item.status as any) || 'NEW',
            source: item.source || 'portal',
            is_admin_approved: item.is_admin_approved,
            created_at: item.created_at,
          }));
          setApiInquiries(mapped);
        }
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Unable to load inquiries.');
      })
      .finally(() => setIsLoading(false));
  }, []);

  const userInquiries = apiInquiries;

  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            <span>My Inquiries & Consultations ({userInquiries.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track inquiries submitted to verified agents, builders, and property owners.
          </p>
        </div>
        <button
          onClick={() => onNavigateRoute('/buy')}
          className="px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
        >
          Explore Properties
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
          Loading inquiries...
        </div>
      ) : userInquiries.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No Inquiries Submitted"
          description="When you contact an agent or request pricing brochures on a property or project, your inquiries will appear here."
          actionText="Browse Marketplace"
          onAction={() => onNavigateRoute('/buy')}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Property / Project</th>
                  <th className="px-5 py-3.5">Assigned Agent / Builder</th>
                  <th className="px-5 py-3.5">Date Inquired</th>
                  <th className="px-5 py-3.5">Lead Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {userInquiries.map((inquiry) => (
                  <tr key={inquiry.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-5 py-4">
                      <div className="font-bold text-slate-900 line-clamp-1">
                        {inquiry.property_title || inquiry.project_name || 'Marketplace Inquiry'}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{inquiry.message}</div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 font-medium text-slate-800">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>{inquiry.agent_name || inquiry.builder_name || 'Horizon Luxury Realty'}</span>
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{new Date(inquiry.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <StatusBadge status={inquiry.status} type="inquiry" size="sm" />
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-right">
                      <button
                        onClick={() => setSelectedInquiry(inquiry)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 hover:bg-blue-50 transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DETAIL INQUIRY DRAWER / MODAL */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Inquiry Record #{selectedInquiry.id}</span>
                <h3 className="text-base font-bold text-slate-900">{selectedInquiry.property_title || 'Property Consultation'}</h3>
              </div>
              <button onClick={() => setSelectedInquiry(null)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-600">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 font-medium">Inquiry Status</span>
                <StatusBadge status={selectedInquiry.status} type="inquiry" />
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Your Submitted Message</p>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 leading-relaxed">
                  {selectedInquiry.message}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <span className="text-slate-400">Assigned Broker / Advisory:</span>
                  <p className="font-semibold text-slate-900 mt-0.5">{selectedInquiry.agent_name || 'Horizon Luxury Realty'}</p>
                </div>
                <div>
                  <span className="text-slate-400">Origination Channel:</span>
                  <p className="font-semibold text-slate-900 mt-0.5 capitalize">{selectedInquiry.source?.replace(/_/g, ' ') || 'Web Portal'}</p>
                </div>
              </div>
            </div>

            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedInquiry(null)}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-slate-200 hover:bg-slate-300 text-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
