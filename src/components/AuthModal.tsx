import React, { useState } from 'react';
import { X, User, Phone, Mail, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';
import { authService, ApiError } from '../api';
import { GoogleAuthButton } from './common/GoogleAuthButton';
import { resolvePortalRole } from '../utils/authRole';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: { name: string; email: string; phone?: string; role?: 'user' | 'agent' | 'admin' }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  if (!isOpen) return null;

  const [authMode, setAuthMode] = useState<'otp' | 'email' | 'register'>('otp');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [serverHint, setServerHint] = useState<string | null>(null);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const res = await authService.sendOtp({ identifier: cleanPhone });
      const otp = (res.data as any)?.otp;
      if (otp) setServerHint(String(otp));
      setOtpStep(true);
    } catch (err: any) {
      setError(err instanceof ApiError ? err.message : 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpValue || otpValue.length < 4) {
      setError('Please enter the verification code');
      return;
    }
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    setError('');
    setIsLoading(true);
    try {
      const res = await authService.verifyOtp({
        identifier: cleanPhone,
        otp: otpValue,
        role: 'buyer',
        full_name: name || undefined,
      });
      const user = res.data?.user;
      onLoginSuccess({
        name: user?.full_name || name || 'User',
        email: user?.email || `${cleanPhone}@99hectares.com`,
        phone: user?.phone || `+91 ${cleanPhone}`,
        role: resolvePortalRole(res.data?.role || user?.role),
      });
      onClose();
    } catch (err: any) {
      setError(err instanceof ApiError ? err.message : 'Invalid verification code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const res =
        authMode === 'register'
          ? await authService.register({
              full_name: name.trim() || email.split('@')[0],
              email: email.trim(),
              password,
              phone: phoneNumber.trim() || undefined,
              role: 'buyer',
            })
          : await authService.login({ email: email.trim(), password });
      const user = res.data?.user;
      onLoginSuccess({
        name: user?.full_name || name || email.split('@')[0],
        email: user?.email || email,
        phone: user?.phone || undefined,
        role: resolvePortalRole(res.data?.role || user?.role),
      });
      onClose();
    } catch (err: any) {
      setError(err instanceof ApiError ? err.message : 'Authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-2">
            <span className="font-serif text-xl font-bold text-amber-500">99</span>
            <span className="font-bold text-sm text-slate-900 tracking-wider">HECTARES</span>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-200 text-slate-500 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="text-center mb-5">
            <h3 className="text-lg font-serif font-bold text-slate-900">
              Welcome to 99 Hectares
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Access curated properties, saved searches, and direct builder rates
            </p>
          </div>

          {/* Toggle between Phone OTP, Email Login, and Register */}
          <div className="flex rounded-lg bg-slate-100 p-1 mb-5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => { setAuthMode('otp'); setOtpStep(false); setError(''); }}
              className={`flex-1 py-1.5 rounded-md transition ${
                authMode === 'otp' ? 'bg-white shadow-xs text-blue-600' : 'text-slate-600'
              }`}
            >
              Mobile OTP
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('email'); setError(''); }}
              className={`flex-1 py-1.5 rounded-md transition ${
                authMode === 'email' ? 'bg-white shadow-xs text-blue-600' : 'text-slate-600'
              }`}
            >
              Email Login
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('register'); setError(''); }}
              className={`flex-1 py-1.5 rounded-md transition ${
                authMode === 'register' ? 'bg-white shadow-xs text-blue-600' : 'text-slate-600'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {authMode === 'otp' ? (
            !otpStep ? (
              <form onSubmit={handleSendOtp} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Your Full Name (Optional)</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Mobile Number</label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                      placeholder="98765 43210"
                      className="w-full px-3 py-2 rounded-r-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold rounded-lg transition shadow cursor-pointer text-xs flex items-center justify-center gap-2"
                >
                  {isLoading ? <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Get One-Time Password (OTP)'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3.5 text-xs animate-in fade-in">
                <div className="p-2.5 bg-blue-50 rounded-lg text-blue-800 text-[11px] text-center">
                  OTP sent to +91 {phoneNumber} {serverHint && <span className="font-semibold block mt-0.5">Code: {serverHint}</span>}
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Enter 6-Digit OTP</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpValue}
                    onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-center tracking-widest text-lg font-bold focus:outline-none focus:border-blue-600"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold rounded-lg transition shadow cursor-pointer text-xs flex items-center justify-center gap-2"
                >
                  {isLoading ? <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Verify & Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => setOtpStep(false)}
                  className="w-full text-center text-slate-400 hover:text-slate-600 text-[11px]"
                >
                  Edit mobile number
                </button>
              </form>
            )
          ) : (
            <form onSubmit={handleEmailSubmit} className="space-y-3.5 text-xs">
              {authMode === 'register' && (
                <>
                  <div>
                    <label className="block text-slate-600 font-medium mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Vikram Malhotra"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-medium mb-1">Phone Number (Optional)</label>
                    <input
                      type="tel"
                      maxLength={10}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                      placeholder="9876543210"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </>
              )}
              <div>
                <label className="block text-slate-600 font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-slate-600 font-medium mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={authMode === 'register' ? 6 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={authMode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold rounded-lg transition shadow cursor-pointer text-xs flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : authMode === 'register' ? (
                  'Create Account'
                ) : (
                  'Sign In with Email'
                )}
              </button>
            </form>
          )}

          {/* Divider and Google Sign-In */}
          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-slate-200 w-full" />
            <span className="bg-white px-2.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Or continue with
            </span>
            <div className="border-t border-slate-200 w-full" />
          </div>

          <GoogleAuthButton
            role="buyer"
            onSuccess={(data) => {
              const u = data.user;
              onLoginSuccess({
                name: u?.full_name || 'User',
                email: u?.email || 'user@99hectares.com',
                phone: u?.phone || undefined,
                role: resolvePortalRole(data.role || u?.role),
              });
              onClose();
            }}
            onError={(msg) => setError(msg)}
          />

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Encrypted with bank-grade 256-bit SSL</span>
          </div>

        </div>

      </div>
    </div>
  );
};
