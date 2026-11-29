import React, { useState, useEffect } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatusBadge } from '../common/StatusBadge';
import { 
  User, 
  Mail, 
  Phone, 
  ShieldCheck, 
  Camera, 
  Save, 
  CheckCircle2, 
  MapPin,
  Lock,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { usersService, tokenStorage, ApiError } from '../../api';

interface UserProfileViewProps {
  onNavigateRoute?: (route: string) => void;
}

export const UserProfileView: React.FC<UserProfileViewProps> = () => {
  const { state, store } = usePlatformStore();
  const user = state.currentUser || {
    id: 1,
    full_name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    phone: '+91 98765 43210',
    role: 'USER' as const,
    is_verified: true,
    is_active: true,
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    bio: 'Private investor and luxury real-estate enthusiast focusing on Golf Course Road and central Delhi residences.',
    created_at: '2024-01-15T00:00:00Z',
  };

  const [fullName, setFullName] = useState(user.full_name);
  const [phone, setPhone] = useState(user.phone || '');
  const [bio, setBio] = useState(user.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user.avatar_url || '');
  const [city, setCity] = useState('Gurugram');
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (tokenStorage.getAccess()) {
      usersService
        .getMe()
        .then((res) => {
          if (res?.data) {
            setFullName(res.data.full_name || '');
            setPhone(res.data.phone || '');
            store.setCurrentUser({
              id: res.data.id,
              full_name: res.data.full_name,
              email: res.data.email,
              phone: res.data.phone || '',
              role: res.data.role as any,
              is_verified: res.data.is_verified,
              is_active: res.data.is_active,
              created_at: res.data.created_at,
              updated_at: res.data.updated_at || res.data.created_at,
            });
          }
        })
        .catch((err) => {
          console.error('Failed to load profile from backend:', err);
        });
    }
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    if (tokenStorage.getAccess()) {
      try {
        const res = await usersService.updateMe({
          full_name: fullName,
          phone: phone,
        });
        if (res?.data) {
          store.updateCurrentUser({
            full_name: res.data.full_name,
            phone: res.data.phone,
          });
        }
      } catch (err: any) {
        setError(err instanceof ApiError ? err.message : 'Failed to update profile');
        setIsLoading(false);
        return;
      }
    } else {
      store.updateCurrentUser({
        full_name: fullName,
        phone,
        bio,
        avatar_url: avatarUrl,
      });
    }
    setIsLoading(false);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <User className="w-5 h-5 text-blue-600" />
          <span>Profile & Account Settings</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage your personal verification credentials, direct contact details, and investor bio.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Profile Header Banner */}
        <div className="h-28 bg-gradient-to-r from-slate-900 via-slate-800 to-blue-900 relative">
          <div className="absolute -bottom-10 left-6 flex items-end gap-4">
            <div className="relative group">
              <img
                src={avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                alt={fullName}
                className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-md bg-white"
              />
              <button
                type="button"
                onClick={() => {
                  const newUrl = prompt('Enter image URL for your profile avatar:');
                  if (newUrl) setAvatarUrl(newUrl);
                }}
                className="absolute inset-0 bg-slate-900/50 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-white"
              >
                <Camera className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-2">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">{fullName}</h3>
                {user.is_verified && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Verified Investor</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 capitalize">{user.role} · Member since 2024</p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="pt-16 p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <span>{error}</span>
            </div>
          )}
          {isSaved && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Profile information has been successfully updated in your account session!</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Legal Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full text-sm border border-slate-200 rounded-lg pl-9 pr-3 py-2 bg-slate-50 text-slate-500 cursor-not-allowed"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Verified primary email linked to notifications.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Mobile Phone</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Protected by Lead Gatekeeper; never exposed without approval.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Resident City</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Investor Bio & Preference Summary</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-lg p-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs shadow-xs transition"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
