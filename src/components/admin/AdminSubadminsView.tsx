import React, { useCallback, useEffect, useState } from 'react';
import {
  UserPlus,
  Shield,
  ShieldCheck,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Power,
  Building2,
  RefreshCw,
} from 'lucide-react';
import {
  adminSubadminsService,
  ApiError,
  SubadminResponse,
} from '../../api';

interface AdminSubadminsViewProps {
  isSuperAdmin: boolean;
  onNavigateRoute: (route: string) => void;
}

export const AdminSubadminsView: React.FC<AdminSubadminsViewProps> = ({
  isSuperAdmin,
  onNavigateRoute,
}) => {
  const [subadmins, setSubadmins] = useState<SubadminResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Create Subadmin form
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [department, setDepartment] = useState('Operations');
  const [adminLevel, setAdminLevel] = useState<'SUB_ADMIN' | 'MODERATOR'>('SUB_ADMIN');

  const fetchSubadmins = useCallback(async () => {
    if (!isSuperAdmin) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminSubadminsService.list();
      setSubadmins(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load subadmin accounts.');
    } finally {
      setIsLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    fetchSubadmins();
  }, [fetchSubadmins]);

  if (!isSuperAdmin) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center max-w-xl mx-auto space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <Shield className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">Super Admin Access Required</h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Only the Super Admin (<code className="font-mono font-bold text-slate-700">admin@99hectares.com</code>) can create or manage subadmin accounts.
        </p>
        <button
          type="button"
          onClick={() => onNavigateRoute('/admin/dashboard')}
          className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const handleCreateSubadmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!fullName.trim() || !email.trim() || !password) {
      setError('Full name, email, and password are required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await adminSubadminsService.create({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim() || null,
        department: department.trim() || null,
        admin_level: adminLevel,
      });
      const created = res?.data;
      setNotice(
        `Subadmin created: ${created?.full_name || fullName} (${created?.email || email}). They can sign in at /admin/login and reset their password anytime via Email OTP.`
      );
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      await fetchSubadmins();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create subadmin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (item: SubadminResponse) => {
    setError(null);
    setNotice(null);
    try {
      await adminSubadminsService.update(item.id, { is_active: !item.is_active });
      setNotice(
        `${item.full_name} (${item.email}) is now ${!item.is_active ? 'Active' : 'Suspended'}.`
      );
      await fetchSubadmins();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update subadmin status.');
    }
  };

  const handleDelete = async (item: SubadminResponse) => {
    if (!window.confirm(`Delete subadmin account "${item.full_name}" (${item.email})?`)) return;
    setError(null);
    setNotice(null);
    try {
      await adminSubadminsService.remove(item.id);
      setNotice(`Deleted subadmin ${item.email}.`);
      await fetchSubadmins();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete subadmin.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-amber-500" />
            <span>Super Admin · Subadmin Management</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Create and manage subadmin accounts. All subadmins can sign in at <code className="font-mono">/admin/login</code> and recover passwords via Email OTP verification.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchSubadmins}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}

      {/* Create New Subadmin Form */}
      <form
        onSubmit={handleCreateSubadmin}
        className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Create New Subadmin</h3>
            <p className="text-[11px] text-slate-500">
              Use a valid email address so the subadmin can receive Forgot Password verification OTPs.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Riya Sharma"
              className="w-full text-xs border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address *</label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="subadmin@company.com"
                className="w-full text-xs border border-slate-300 rounded-xl pl-9 pr-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Phone (Optional)</label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full text-xs border border-slate-300 rounded-xl pl-9 pr-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Initial Password *</label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full text-xs border border-slate-300 rounded-xl pl-9 pr-9 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Role Level</label>
            <select
              value={adminLevel}
              onChange={(e) => setAdminLevel(e.target.value as 'SUB_ADMIN' | 'MODERATOR')}
              className="w-full text-xs border border-slate-300 rounded-xl px-3.5 py-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="SUB_ADMIN">Sub Admin</option>
              <option value="MODERATOR">Moderator</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Department</label>
            <div className="relative">
              <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Operations / Verification"
                className="w-full text-xs border border-slate-300 rounded-xl pl-9 pr-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-amber-400" />
            <span>{isSubmitting ? 'Creating Subadmin...' : 'Create Subadmin Account'}</span>
          </button>
        </div>
      </form>

      {/* Subadmin List */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Registered Admin &amp; Subadmin Accounts ({subadmins.length})
          </h3>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Loading admin accounts...</div>
        ) : subadmins.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">No admin accounts found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3">Administrator</th>
                  <th className="px-5 py-3">Role &amp; Department</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Last Login</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {subadmins.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">{item.full_name}</div>
                      <div className="text-[11px] text-slate-500">{item.email}</div>
                      {item.phone && <div className="text-[10px] text-slate-400">{item.phone}</div>}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          item.is_super_admin
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        <Shield className="w-3 h-3" />
                        <span>{item.is_super_admin ? 'SUPER ADMIN' : item.admin_level}</span>
                      </span>
                      {item.department && (
                        <div className="text-[11px] text-slate-500 mt-1">{item.department}</div>
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.is_active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {item.is_active ? 'ACTIVE' : 'SUSPENDED'}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-slate-500 text-[11px]">
                      {item.last_login_at
                        ? new Date(item.last_login_at).toLocaleString()
                        : 'Never logged in'}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      {item.is_super_admin ? (
                        <span className="text-[11px] font-semibold text-amber-600">Primary Super Admin</span>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(item)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                              item.is_active
                                ? 'text-amber-700 border-amber-200 hover:bg-amber-50'
                                : 'text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                            }`}
                          >
                            <Power className="w-3 h-3" />
                            <span>{item.is_active ? 'Suspend' : 'Activate'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-rose-600 border border-rose-200 hover:bg-rose-50 transition cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
