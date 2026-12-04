import React, { useState, useEffect } from 'react';
import {
  Shield,
  Lock,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Server,
  AlertTriangle,
  Mail,
  CheckCircle2,
  X,
} from 'lucide-react';
import { AuthUser } from '../../types';
import { authService, ApiError, tokenStorage } from '../../api';
import { resolvePortalRole } from '../../utils/authRole';

interface AdminLoginPageProps {
  onAdminLoginSuccess: (user: AuthUser) => void;
  onNavigateRoute: (path: string) => void;
}

const WORKSTATION_PREF_KEY = '99h_admin_workstation_remember';

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onAdminLoginSuccess,
  onNavigateRoute,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(WORKSTATION_PREF_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [error, setError] = useState('');
  const [loginSuccessNotice, setLoginSuccessNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Forgot password with Email OTP verification state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState<'email' | 'otp' | 'reset' | 'done'>('email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotNotice, setForgotNotice] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const openForgotPasswordModal = () => {
    setForgotEmail(email.trim());
    setForgotOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setForgotError('');
    setForgotNotice('');
    setForgotStep('email');
    setShowForgotModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both administrative credentials');
      return;
    }

    setError('');
    setLoginSuccessNotice('');
    setIsLoading(true);
    try {
      const res = await authService.login({ email: email.trim().toLowerCase(), password });

      const user = res.data?.user;
      const portalRole = resolvePortalRole(res.data?.role || user?.role);
      if (portalRole !== 'admin') {
        tokenStorage.clear();
        setError('Access denied: This account does not have Administrator privileges.');
        return;
      }

      try {
        localStorage.setItem(WORKSTATION_PREF_KEY, String(rememberMe));
      } catch {
        // ignore storage error
      }

      const adminUser: AuthUser = {
        name: user?.full_name || 'System Administrator',
        email: user?.email || email.trim().toLowerCase(),
        role: 'admin',
        phone: user?.phone || undefined,
      };

      setSuccessMsg('Credentials verified. Launching Admin Command Center...');
      onAdminLoginSuccess(adminUser);
      onNavigateRoute('/admin/dashboard');
    } catch (err: any) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Invalid credentials or administrative authentication failed.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestResetOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanEmail = forgotEmail.trim().toLowerCase();
    if (!cleanEmail) {
      setForgotError('Please enter your administrator or subadmin email address.');
      return;
    }
    setForgotError('');
    setForgotNotice('');
    setForgotLoading(true);
    try {
      await authService.requestPasswordReset({ email: cleanEmail });
      setForgotStep('otp');
      setForgotNotice(`Verification OTP sent to ${cleanEmail}. Check your inbox to continue.`);
    } catch (err: any) {
      setForgotError(err instanceof ApiError ? err.message : 'Failed to send password reset OTP.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleVerifyResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = forgotEmail.trim().toLowerCase();
    const cleanOtp = forgotOtp.trim();
    if (cleanOtp.length < 4) {
      setForgotError('Please enter the 6-digit OTP sent to your email.');
      return;
    }
    setForgotError('');
    setForgotNotice('');
    setForgotLoading(true);
    try {
      await authService.verifyPasswordResetOtp({ email: cleanEmail, otp: cleanOtp });
      setForgotStep('reset');
      setForgotNotice('Email verified successfully. Enter your new password below.');
    } catch (err: any) {
      setForgotError(err instanceof ApiError ? err.message : 'Invalid or expired OTP code.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleConfirmPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = forgotEmail.trim().toLowerCase();
    if (newPassword.length < 6) {
      setForgotError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setForgotError('Passwords do not match.');
      return;
    }
    setForgotError('');
    setForgotNotice('');
    setForgotLoading(true);
    try {
      await authService.confirmPasswordReset({
        email: cleanEmail,
        otp: forgotOtp.trim(),
        new_password: newPassword,
      });
      setForgotStep('done');
      setEmail(cleanEmail);
      setPassword('');
      setLoginSuccessNotice(`Password updated for ${cleanEmail}. Sign in with your new password.`);
    } catch (err: any) {
      setForgotError(err instanceof ApiError ? err.message : 'Unable to reset password. Please retry.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#070f1e] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 text-white relative">

      {/* Subtle geometric security background lines */}
      <div className="absolute inset-0 opacity-15 pointer-events-none overflow-hidden">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#38bdf8" strokeWidth="0.75" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="max-w-md mx-auto w-full relative z-10">

        {/* Top Back Navigation */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => onNavigateRoute('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Public Marketplace</span>
          </button>

          {/* Subtle Architectural Elevation Linework */}
          <svg
            aria-hidden="true"
            viewBox="0 0 800 600"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
            preserveAspectRatio="none"
          >
            <defs>
              <pattern id="archGrid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#93c5fd" strokeWidth="0.6" />
              </pattern>
            </defs>
            <rect width="800" height="600" fill="url(#archGrid)" />
            {/* Minimal Skyline Silhouette Accents */}
            <path
              d="M520 600 L520 260 L585 230 L585 600 M605 600 L605 160 L675 190 L675 600 M690 600 L690 290 L750 290 L750 600"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.2"
              className="anim-gold-pulse"
            />
          </svg>

        {/* Admin Card */}
        <div className="bg-[#0b172d] border border-slate-700/80 rounded-3xl p-8 sm:p-10 shadow-2xl backdrop-blur-xl">

          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center font-bold shadow-lg shadow-amber-400/20">
              <Shield className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-white tracking-tight">
                99 Hectares Admin
              </h1>
              <p className="text-xs text-slate-400">
                Super Admin &amp; Subadmin governance portal
              </p>
            </div>

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {loginSuccessNotice && (
            <div className="mb-5 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{loginSuccessNotice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Administrator Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="admin@99hectares.com"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 text-sm focus:border-amber-400 focus:ring-1 focus:ring-amber-400 focus:outline-none transition"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={openForgotPasswordModal}
                  className="text-xs text-amber-400 hover:text-amber-300 transition cursor-pointer font-semibold"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 text-sm focus:border-amber-400 focus:ring-1 focus:ring-amber-400 focus:outline-none transition pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

                {successMsg && (
                  <div
                    role="status"
                    className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                    <span>{successMsg}</span>
                  </div>
                )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 disabled:opacity-60 text-slate-950 font-bold text-sm shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              {isLoading ? (
                <span className="inline-block w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Login to Admin</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800 space-y-2 text-[11px] text-slate-400">
            <p className="leading-relaxed">
              Subadmin accounts are provisioned exclusively by Super Admin (<span className="text-amber-300 font-mono">admin@99hectares.com</span>) inside the Admin Portal.
            </p>
            {import.meta.env.DEV && (
              <div className="flex items-center justify-between pt-1">
                <span>Dev quick fill:</span>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@99hectares.com');
                    setPassword('admin123');
                  }}
                  className="text-amber-400 hover:underline font-mono cursor-pointer"
                >
                  admin@99hectares.com
                </button>
              </div>
            )}
          </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => handleRememberChange(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 text-[#0A1526] focus:ring-[#1853A3]"
                      />
                      <span>Remember This Workstation</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#0A1526] via-[#122647] to-[#0A1526] hover:from-[#122647] hover:to-[#1853A3] disabled:opacity-65 text-white font-bold text-sm border border-amber-400/50 shadow-lg shadow-slate-900/15 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                  >
                    {isLoading ? (
                      <>
                        <span className="inline-block w-4 h-4 border-2 border-amber-300/35 border-t-amber-300 rounded-full animate-spin" />
                        <span>Verifying Credentials...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 text-amber-400" />
                        <span>Secure Admin Login</span>
                        <ArrowRight className="w-4 h-4 text-amber-400" />
                      </>
                    )}
                  </button>
                </form>

                {/* Role & Security Assurance */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Authorized Administrators Only</span>
                  </span>
                  <span className="text-slate-400">256-bit SSL</span>
                </div>
              </div>
            </div>
          </div>

          {/* Compact Copyright Bar */}
          <div className="pt-6 text-center text-[11px] text-slate-500">
            © 2026 99 Hectares. All rights reserved.
          </div>
        </section>
      </div>

      {/* Forgot Password Modal — Email OTP Verification + Password Reset */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b172d] border border-slate-700 rounded-3xl max-w-md w-full p-6 sm:p-7 text-white relative shadow-2xl">
            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">Reset Admin / Subadmin Password</h3>
                <p className="text-[11px] text-slate-400">
                  Verify your email address via OTP before setting a new password
                </p>
              </div>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center gap-1.5 mb-5 text-[10px] font-bold uppercase tracking-wider">
              <span className={`flex-1 py-1.5 text-center rounded-lg ${forgotStep === 'email' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'}`}>
                1. Email
              </span>
              <span className={`flex-1 py-1.5 text-center rounded-lg ${forgotStep === 'otp' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'}`}>
                2. Verify OTP
              </span>
              <span className={`flex-1 py-1.5 text-center rounded-lg ${forgotStep === 'reset' || forgotStep === 'done' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'}`}>
                3. New Password
              </span>
            </div>

            {forgotError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{forgotError}</span>
              </div>
            )}

            {forgotNotice && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{forgotNotice}</span>
              </div>
            )}

            {forgotStep === 'email' && (
              <form onSubmit={handleRequestResetOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Registered Admin / Subadmin Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="admin@99hectares.com or subadmin email"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 text-xs focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-bold text-xs transition cursor-pointer"
                >
                  {forgotLoading ? 'Sending Verification OTP...' : 'Send Verification OTP to Email'}
                </button>
              </form>
            )}

            {forgotStep === 'otp' && (
              <form onSubmit={handleVerifyResetOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    6-Digit Email Verification OTP
                  </label>
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    maxLength={6}
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit OTP from email"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 text-sm tracking-widest font-mono text-center focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-bold text-xs transition cursor-pointer"
                >
                  {forgotLoading ? 'Verifying OTP...' : 'Verify Email OTP'}
                </button>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep('email');
                      setForgotError('');
                      setForgotNotice('');
                    }}
                    className="hover:text-white cursor-pointer"
                  >
                    Change Email
                  </button>
                  <button
                    type="button"
                    disabled={forgotLoading}
                    onClick={() => handleRequestResetOtp()}
                    className="text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
                  >
                    Resend OTP
                  </button>
                </div>
              </form>
            )}

            {forgotStep === 'reset' && (
              <form onSubmit={handleConfirmPasswordReset} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 text-xs focus:border-amber-400 focus:outline-none pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold text-xs transition cursor-pointer"
                >
                  {forgotLoading ? 'Updating Password...' : 'Reset Password'}
                </button>
              </form>
            )}

            {forgotStep === 'done' && (
              <div className="text-center space-y-4 py-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <p className="text-xs text-slate-300 leading-relaxed">
                  Password for <span className="font-mono text-white">{forgotEmail}</span> has been reset. You can now sign in with your new password.
                </p>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition cursor-pointer"
                >
                  Back to Admin Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
