import React, { useState } from 'react';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { 
  Users, 
  ShieldCheck, 
  ShieldAlert, 
  Search, 
  Check, 
  X, 
  Ban, 
  UserCheck, 
  KeyRound, 
  UserCog,
  Mail,
  Phone,
  AlertCircle
} from 'lucide-react';
import { User, UserRole } from '../../types/models';

import { adminUsersService, tokenStorage, ApiError } from '../../api';

export const AdminUsersView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [apiUsers, setApiUsers] = useState<User[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [mutationNotice, setMutationNotice] = useState('');

  const fetchUsers = React.useCallback(async () => {
    if (!tokenStorage.getAccess()) return;
    setIsLoading(true);
    setError('');
    try {
      const roleParam = roleFilter !== 'ALL' ? (roleFilter === 'USER' ? 'buyer' : roleFilter.toLowerCase()) : undefined;
      const res = await adminUsersService.list({
        role: roleParam,
        search: searchQuery.trim() || undefined,
        page_size: 100,
      });
      if (res && Array.isArray(res.data)) {
        const mapped: User[] = res.data.map((u) => ({
          id: u.id,
          full_name: u.full_name,
          email: u.email,
          phone: u.phone || '',
          role: (u.role?.toLowerCase() as UserRole) || 'buyer',
          is_active: u.is_active,
          is_verified: u.is_verified,
          created_at: u.created_at,
          updated_at: u.updated_at,
        }));
        setApiUsers(mapped);
        setTotalUsers(res.total ?? mapped.length);
      }
    } catch (err: any) {
      setError(err instanceof ApiError ? err.message : 'Failed to load user directory from backend.');
    } finally {
      setIsLoading(false);
    }
  }, [roleFilter, searchQuery]);

  React.useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = apiUsers.filter((u) => {
    const matchesSearch =
      u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.phone && u.phone.includes(searchQuery));

    if (!matchesSearch) return false;
    if (roleFilter === 'ALL') return true;
    const expected = roleFilter === 'USER' ? 'buyer' : roleFilter.toLowerCase();
    return u.role === expected;
  });

  const handleToggleStatus = (_u: User) => {
    setMutationNotice('Backend API does not yet expose an admin endpoint to activate/suspend user accounts (PATCH /api/v1/admin/users/{id}).');
  };

  const handleToggleVerified = (_u: User) => {
    setMutationNotice('Backend API does not yet expose an admin endpoint to verify user accounts (PATCH /api/v1/admin/users/{id}).');
  };

  const handleRoleChange = (_userId: number, _nextRole: UserRole) => {
    setMutationNotice('Backend API does not yet expose an admin endpoint to change user roles (PATCH /api/v1/admin/users/{id}).');
  };

  return (
    <div className="space-y-6">
      {(error || mutationNotice) && (
        <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
          error ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-amber-50 border-amber-200 text-amber-800'
        }`}>
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error || mutationNotice}</span>
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span>Platform User Directory & Role Permissions ({totalUsers})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage authenticated buyer accounts, broker privileges, builder identities, and administrator roles.
          </p>
        </div>

        {/* Filter by Role */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-semibold">
          {['ALL', 'USER', 'AGENT', 'BUILDER', 'ADMIN'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${
                roleFilter === r
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {r === 'ALL' ? 'All Accounts' : r}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, email, or phone..."
          className="w-full text-xs border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {filteredUsers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Users Found"
          description="No accounts match your current search query or role filter."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">User Identity</th>
                  <th className="px-5 py-3.5">Contact Coordinates</th>
                  <th className="px-5 py-3.5">Assigned Role</th>
                  <th className="px-5 py-3.5">Verification</th>
                  <th className="px-5 py-3.5">Account Status</th>
                  <th className="px-5 py-3.5 text-right">Access Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={u.avatar_url || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80`}
                          alt={u.full_name}
                          className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200"
                        />
                        <div className="min-w-0">
                          <span className="font-bold text-slate-900 block truncate">{u.full_name}</span>
                          <span className="text-[10px] text-slate-400">UID #{u.id} · Joined {new Date(u.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="text-slate-800 font-medium block">{u.email}</span>
                      <span className="text-[10px] text-slate-400">{u.phone || 'No Phone Linked'}</span>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                        className="text-xs font-bold border border-slate-200 rounded-lg px-2.5 py-1 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="USER">Customer / Buyer</option>
                        <option value="AGENT">RERA Broker / Agent</option>
                        <option value="BUILDER">Real Estate Developer</option>
                        <option value="ADMIN">System Administrator</option>
                      </select>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleVerified(u)}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition ${
                          u.is_verified
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        {u.is_verified ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                        <span>{u.is_verified ? 'Verified ID' : 'Unverified'}</span>
                      </button>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.is_active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.is_active ? 'ACTIVE' : 'SUSPENDED'}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold border transition ${
                          u.is_active
                            ? 'text-rose-600 border-rose-200 hover:bg-rose-50'
                            : 'text-emerald-600 border-emerald-200 hover:bg-emerald-50'
                        }`}
                      >
                        {u.is_active ? 'Suspend' : 'Reactivate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
