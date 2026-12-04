import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  AlertTriangle,
  CheckCircle2,
  Building2,
  Compass,
  TrendingUp,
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
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetStep, setResetStep] = useState<'request' | 'confirm' | 'done'>('request');
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleRememberChange = (checked: boolean) => {
    setRememberMe(checked);
    try {
      localStorage.setItem(WORKSTATION_PREF_KEY, String(checked));
    } catch {
      // ignore storage failure
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your administrator email address and password.');
      return;
    }

    setError('');
    setSuccessMsg('');
    setIsLoading(true);
    try {
      const res = await authService.login({
        email: email.trim().toLowerCase(),
        password,
      });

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

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) {
      setResetError('Please enter your administrator email address.');
      return;
    }
    setResetError('');
    setResetLoading(true);
    try {
      await authService.requestPasswordReset({ email: resetEmail.trim().toLowerCase() });
      setResetStep('confirm');
    } catch (err) {
      setResetError(
        err instanceof ApiError
          ? err.message
          : 'Unable to send password reset verification code.'
      );
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetOtp.trim() || newPassword.length < 6) {
      setResetError('Please enter the verification code and a new password (min 6 characters).');
      return;
    }
    setResetError('');
    setResetLoading(true);
    try {
      await authService.confirmPasswordReset({
        email: resetEmail.trim().toLowerCase(),
        otp: resetOtp.trim(),
        new_password: newPassword,
      });
      setResetStep('done');
    } catch (err) {
      setResetError(
        err instanceof ApiError ? err.message : 'Unable to verify code or reset password.'
      );
    } finally {
      setResetLoading(false);
    }
  };

  const closeForgotModal = () => {
    setShowForgotModal(false);
    setResetStep('request');
    setResetOtp('');
    setNewPassword('');
    setResetError('');
  };

  return (
    <div className="flex-1 bg-[#f8fafc] flex flex-col font-sans">
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-76px)]">
        {/* ============================================================
            LEFT SIDE (58% Desktop / Compact Banner Mobile): Architectural Showcase
           ============================================================ */}
        <section
          aria-label="99 Hectares Architectural Showcase"
          className="lg:col-span-7 relative bg-[#071122] text-white overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-14 xl:p-16"
        >
          {/* Luxury Skyscraper Architectural Photography */}
          <img
            src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80"
            alt="Modern luxury glass residential and commercial skyline"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-35 scale-[1.02]"
          />

          {/* Midnight Navy Depth Gradients */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#050b17]/95 via-[#071329]/80 to-[#0f2647]/70" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050b17] via-transparent to-[#050b17]/60" />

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

          {/* Top Bar: 99 HECTARES Brand & Public Return Link */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-amber-400/40 flex items-center justify-center shadow-sm">
                <Building2 className="w-5 h-5 text-amber-400" />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif text-2xl font-extrabold tracking-tight text-amber-400">
                  99
                </span>
                <span className="text-sm font-extrabold tracking-[0.22em] text-white uppercase">
                  HECTARES
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateRoute('/')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/15 text-xs font-semibold text-slate-200 hover:text-white transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
              <span>Public Marketplace</span>
            </button>
          </div>

          {/* Center Architectural Statement */}
          <div className="relative z-10 my-8 lg:my-auto max-w-2xl space-y-5 anim-arch-rise">
            <div className="flex items-center gap-3">
              <span className="w-12 h-[2px] bg-gradient-to-r from-amber-400 to-amber-200 rounded-full" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-300">
                EXECUTIVE GOVERNANCE SUITE
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] xl:text-5xl font-bold tracking-tight text-white leading-[1.12]">
              Building Spaces.
              <br />
              <span className="text-amber-300">Creating Futures.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl font-normal">
              Welcome to the command center of 99 Hectares. Manage properties, builders, agents,
              customers and real estate operations from one secure platform.
            </p>
          </div>

          {/* Bottom 3 Highlights */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-4">
            {[
              {
                icon: Building2,
                title: 'Property Management',
                sub: 'Inventory & RERA moderation',
              },
              {
                icon: Compass,
                title: 'Builder Network',
                sub: 'Developers & flagship projects',
              },
              {
                icon: TrendingUp,
                title: 'Real Estate Intelligence',
                sub: 'Verified leads & analytics',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-3.5 sm:p-4 rounded-2xl bg-white/[0.06] backdrop-blur-md border border-white/10 hover:border-amber-400/35 transition flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2"
                >
                  <div className="w-8 h-8 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white tracking-wide">{item.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{item.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ============================================================
            RIGHT SIDE (42% Desktop): Clean Enterprise Admin Auth Form
           ============================================================ */}
        <section
          aria-label="Administrator Authentication"
          className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-14 bg-[#f8fafc]"
        >
          <div className="my-auto max-w-md w-full mx-auto">
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-200/60 overflow-hidden">
              {/* Fine Navy + Gold Top Accent Line */}
              <div className="h-1.5 w-full bg-gradient-to-r from-[#0A1526] via-amber-400 to-[#1853A3]" />

              <div className="p-7 sm:p-9 space-y-6">
                {/* Header */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#1853A3]">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                      PLATFORM ADMINISTRATION
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                      TLS 1.3
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0A1526] tracking-tight">
                    Welcome Back
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Sign in to access your 99 Hectares administration workspace.
                  </p>
                </div>

                {/* Full-width Sign In Bar (Public Admin registration removed) */}
                <div className="p-1 bg-slate-100 rounded-xl border border-slate-200/80">
                  <div className="w-full py-2 text-xs font-bold rounded-lg bg-[#0A1526] text-white text-center shadow-xs">
                    Sign In
                  </div>
                </div>

                {/* Error & Success Feedback */}
                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2.5"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {successMsg && (
                  <div
                    role="status"
                    className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                    <span>{successMsg}</span>
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="block text-xs font-bold text-slate-700 mb-1.5"
                    >
                      Administrator Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="admin-email"
                        type="email"
                        required
                        autoComplete="username"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setError('');
                        }}
                        placeholder="name@company.com"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50/70 border border-slate-300 text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:border-[#1853A3] focus:ring-2 focus:ring-[#1853A3]/15 focus:outline-none transition"
                        autoFocus
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="admin-password"
                        className="block text-xs font-bold text-slate-700"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setResetEmail(email);
                          setShowForgotModal(true);
                        }}
                        className="text-xs font-semibold text-[#1853A3] hover:text-[#0A1526] transition cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="admin-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError('');
                        }}
                        placeholder="Enter password"
                        className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-50/70 border border-slate-300 text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:border-[#1853A3] focus:ring-2 focus:ring-[#1853A3]/15 focus:outline-none transition"
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition p-1 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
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

      {/* ============================================================
          FORGOT PASSWORD MODAL (Real backend OTP reset + support)
         ============================================================ */}
      {showForgotModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeForgotModal}
        >
          <div
            className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl relative text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeForgotModal}
              aria-label="Close recovery modal"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-[#0A1526] text-amber-400 flex items-center justify-center mx-auto mb-3 shadow-md">
              <KeyRound className="w-6 h-6" />
            </div>

            <h3 className="font-serif text-xl font-bold text-slate-900 text-center">
              Administrator Password Recovery
            </h3>

            {resetStep === 'done' ? (
              <div className="text-center space-y-4 mt-4">
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Password reset confirmed. Sign in with your new password.</span>
                </div>
                <button
                  type="button"
                  onClick={closeForgotModal}
                  className="w-full py-2.5 rounded-xl bg-[#0A1526] hover:bg-[#132542] text-white font-bold cursor-pointer"
                >
                  Return to Admin Login
                </button>
              </div>
            ) : resetStep === 'confirm' ? (
              <form onSubmit={handleResetConfirm} className="space-y-3.5 mt-4">
                <p className="text-slate-500 text-center">
                  Enter the verification OTP sent to <strong>{resetEmail}</strong> along with your new password.
                </p>
                {resetError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
                    {resetError}
                  </div>
                )}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Verification Code (OTP)</label>
                  <input
                    type="text"
                    required
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-[#1853A3]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-[#1853A3]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full py-2.5 rounded-xl bg-[#0A1526] hover:bg-[#132542] text-white font-bold disabled:opacity-60 cursor-pointer"
                >
                  {resetLoading ? 'Updating Password...' : 'Confirm Password Reset'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetRequest} className="space-y-4 mt-3">
                <p className="text-slate-500 text-center leading-relaxed">
                  Enter your registered administrator email to receive a reset verification code, or contact platform security support.
                </p>
                {resetError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
                    {resetError}
                  </div>
                )}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Administrator Email</label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-[#1853A3]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full py-2.5 rounded-xl bg-[#0A1526] hover:bg-[#132542] text-white font-bold disabled:opacity-60 cursor-pointer"
                >
                  {resetLoading ? 'Sending Reset Code...' : 'Send Recovery Code'}
                </button>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center text-[11px] text-slate-600">
                  Security Escalation: <span className="font-mono font-semibold text-[#0A1526]">devops@99hectares.com</span>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
