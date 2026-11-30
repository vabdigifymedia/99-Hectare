import React, { useState, useRef, useEffect } from 'react';
import { 
  Building2, 
  ShieldCheck, 
  ArrowRight, 
  Phone, 
  CheckCircle2, 
  Sparkles, 
  ArrowLeft, 
  Lock, 
  Briefcase,
  Mail,
  Eye,
  EyeOff
} from 'lucide-react';
import { AuthUser } from '../../types';
import { authService, ApiError } from '../../api';
import { GoogleAuthButton } from '../common/GoogleAuthButton';

interface UserLoginPageProps {
  onLoginSuccess: (user: AuthUser) => void;
  onNavigateRoute: (path: string) => void;
}

export const UserLoginPage: React.FC<UserLoginPageProps> = ({
  onLoginSuccess,
  onNavigateRoute
}) => {
  const [authMethod, setAuthMethod] = useState<'otp' | 'email'>('otp');
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);

  // Email form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailMode, setEmailMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');

  const [error, setError] = useState('');
  const [serverHintOtp, setServerHintOtp] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [isResendActive, setIsResendActive] = useState(false);

  const otpInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    let timer: any;
    if (step === 'otp' && countdown > 0) {
      timer = setInterval(() => setCountdown(prev => prev - 1), 1000);
    } else if (countdown === 0) {
      setIsResendActive(true);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const res = await authService.sendOtp({ identifier: cleanPhone });
      const serverOtp = (res.data as any)?.otp;
      if (serverOtp) {
        setServerHintOtp(String(serverOtp));
      }
      setStep('otp');
      setCountdown(30);
      setIsResendActive(false);
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 100);
    } catch (err: any) {
      setError(err instanceof ApiError ? err.message : 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto move to next input
    if (value && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const entered = otp.join('');
    if (entered.length < 6) {
      setError('Please enter the full 6-digit OTP');
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      const cleanPhone = phone.replace(/\D/g, '');
      const res = await authService.verifyOtp({ identifier: cleanPhone, otp: entered, role: 'buyer' });
      const user = res.data?.user;
      const authUser: AuthUser = {
        name: user?.full_name || 'Verified User',
        email: user?.email || `${cleanPhone}@99hectares.com`,
        role: 'user',
        phone: user?.phone || `+91 ${cleanPhone}`,
      };
      onLoginSuccess(authUser);
      onNavigateRoute('/dashboard');
    } catch (err: any) {
      setError(err instanceof ApiError ? err.message : 'Invalid OTP. Please check and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!isResendActive) return;
    setError('');
    setIsLoading(true);
    try {
      const cleanPhone = phone.replace(/\D/g, '');
      const res = await authService.sendOtp({ identifier: cleanPhone });
      const serverOtp = (res.data as any)?.otp;
      if (serverOtp) {
        setServerHintOtp(String(serverOtp));
      }
      setCountdown(30);
      setIsResendActive(false);
      setOtp(['', '', '', '', '', '']);
      otpInputsRef.current[0]?.focus();
    } catch (err: any) {
      setError(err instanceof ApiError ? err.message : 'Failed to resend OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide your email address and password');
      return;
    }
    if (emailMode === 'register' && password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      const res = emailMode === 'register'
        ? await authService.register({
            full_name: fullName.trim() || email.split('@')[0],
            email: email.trim().toLowerCase(),
            password,
            role: 'buyer'
          })
        : await authService.login({
            email: email.trim().toLowerCase(),
            password
          });

      const user = res.data?.user;
      const authUser: AuthUser = {
        name: user?.full_name || fullName || 'Verified User',
        email: user?.email || email,
        role: (user?.role as any) || 'user',
        phone: user?.phone || undefined,
      };
      onLoginSuccess(authUser);
      onNavigateRoute('/dashboard');
    } catch (err: any) {
      setError(err instanceof ApiError ? err.message : 'Authentication failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#f8fafc] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto w-full bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        
        {/* Left Side: Architectural Editorial Showcase */}
        <div className="lg:col-span-6 relative bg-slate-950 text-white p-8 sm:p-12 flex flex-col justify-between overflow-hidden">
          {/* Background Image */}
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBpsFmh056ks3hl71vGgW46wRnHgC5gnoitmllcgqives_2xyppNG2hHerpbCrSkVLmXaHtgcZYPHc7KnBoKD16FFvBq4GwETAidVsSzv4wde-xtCH7P0HKbgRflPk0mtdZvjRe_1t6U_iaLTqYxghYtXpLxODYmdtBARWefuZ7d5mdqYGVoPAgacFL0-jLh5uZ03Ayr23DgduJ_Kq9yIO6sYPdINmNflSD--423Ta6IiGNIBgDprfUKA"
            alt="Luxury Architecture"
            className="absolute inset-0 w-full h-full object-cover opacity-35 filter brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071124] via-[#071124]/75 to-transparent"></div>

          {/* Top Branding */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-semibold mb-4 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>India's Premier Real Estate Network</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
              Curated Living. <br />Institutional Trust.
            </h1>
          </div>

          {/* Value Highlights */}
          <div className="relative z-10 my-8 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                <strong className="text-white font-semibold">100% Verified Listings:</strong> Every property is verified against official RERA certificates and legal records.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                <strong className="text-white font-semibold">Direct Developer Connect:</strong> Zero spam brokers; connect directly with authorized project teams.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                <strong className="text-white font-semibold">Saved Portfolios & Alerts:</strong> Track price drops, new launch notifications and site visit bookings.
              </p>
            </div>
          </div>

          {/* Bottom Security Note */}
          <div className="relative z-10 pt-4 border-t border-white/10 flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Encrypted with bank-grade 256-bit security.</span>
          </div>
        </div>

        {/* Right Side: Login Card */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between mb-8">
              <button
                onClick={() => onNavigateRoute('/')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </button>

              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                User Sign In
              </span>
            </div>

            <div className="mb-6">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
                Welcome to 99 Hectares
              </h2>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Sign in to discover properties, save your favourites and manage your enquiries.
              </p>
            </div>

            {/* Tab selection: Phone OTP vs Email */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('otp');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  authMethod === 'otp'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Mobile OTP</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('email');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  authMethod === 'email'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email &amp; Password</span>
              </button>
            </div>

            {error && (
              <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            {authMethod === 'email' ? (
              <form onSubmit={handleEmailSubmit} className="space-y-4 animate-in fade-in duration-150">
                {emailMode === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 text-sm font-medium"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 text-sm font-medium"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Password
                    </label>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={emailMode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                      className="w-full px-4 py-3 pr-10 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 text-sm font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                >
                  {isLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>{emailMode === 'register' ? 'Create Account' : 'Sign In with Email'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEmailMode(emailMode === 'login' ? 'register' : 'login');
                      setError('');
                    }}
                    className="text-xs text-blue-600 hover:underline font-semibold"
                  >
                    {emailMode === 'login'
                      ? "Don't have an account yet? Register here"
                      : 'Already have an account? Sign in'}
                  </button>
                </div>

                <div className="relative flex items-center justify-center my-3">
                  <div className="border-t border-slate-200 w-full" />
                  <span className="bg-white px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Or
                  </span>
                  <div className="border-t border-slate-200 w-full" />
                </div>

                <GoogleAuthButton
                  role="buyer"
                  onSuccess={(data) => {
                    const u = data.user;
                    const authRole = (data.role || u?.role || 'buyer').toLowerCase();
                    const authUser: AuthUser = {
                      name: u?.full_name || 'User',
                      email: u?.email || 'user@99hectares.com',
                      role: authRole === 'agent' ? 'agent' : 'user',
                      phone: u?.phone || undefined,
                    };
                    onLoginSuccess(authUser);
                    if (authRole === 'agent') {
                      onNavigateRoute('/agent/dashboard');
                    } else {
                      onNavigateRoute('/');
                    }
                  }}
                  onError={(errMsg) => setError(errMsg)}
                />
              </form>
            ) : step === 'phone' ? (
              <form onSubmit={handlePhoneSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                    Mobile Number
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-300 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 transition overflow-hidden">
                    <div className="px-3.5 py-3 bg-slate-50 border-r border-slate-200 text-sm font-semibold text-slate-700 select-none">
                      🇮🇳 +91
                    </div>
                    <input
                      type="tel"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value.replace(/\D/g, ''));
                        setError('');
                      }}
                      placeholder="98765 43210"
                      className="w-full px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none font-medium tracking-wide"
                      autoFocus
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    We will send a 6-digit One Time Password (OTP) to verify your account.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                >
                  {isLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Continue with OTP</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="relative flex items-center justify-center my-4">
                  <div className="border-t border-slate-200 w-full" />
                  <span className="bg-white px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Or
                  </span>
                  <div className="border-t border-slate-200 w-full" />
                </div>

                <GoogleAuthButton
                  role="buyer"
                  onSuccess={(data) => {
                    const u = data.user;
                    const authRole = (data.role || u?.role || 'buyer').toLowerCase();
                    const authUser: AuthUser = {
                      name: u?.full_name || 'User',
                      email: u?.email || 'user@99hectares.com',
                      role: authRole === 'agent' ? 'agent' : 'user',
                      phone: u?.phone || undefined,
                    };
                    onLoginSuccess(authUser);
                    if (authRole === 'agent') {
                      onNavigateRoute('/agent/dashboard');
                    } else {
                      onNavigateRoute('/');
                    }
                  }}
                  onError={(errMsg) => setError(errMsg)}
                />
              </form>
            ) : (
              <div className="space-y-5 animate-in fade-in duration-200">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-500 block text-[11px]">OTP sent to</span>
                    <span className="font-semibold text-slate-900">+91 {phone}</span>
                  </div>
                  <button
                    onClick={() => {
                      setStep('phone');
                      setError('');
                    }}
                    className="text-blue-600 hover:underline font-semibold text-xs cursor-pointer"
                  >
                    Change Number
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                    Enter 6-Digit OTP
                  </label>
                  <div className="flex items-center justify-between gap-2 sm:gap-3">
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => (otpInputsRef.current[idx] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(idx, e)}
                        className="w-11 h-13 sm:w-12 sm:h-14 text-center font-bold text-lg text-slate-900 bg-white border border-slate-300 rounded-xl focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none transition shadow-sm"
                      />
                    ))}
                  </div>
                  {serverHintOtp ? (
                    <p className="text-[11px] text-blue-600 mt-2 font-medium bg-blue-50 py-1 px-2 rounded-lg border border-blue-100">
                      Dev test OTP: <span className="font-mono font-bold tracking-wider">{serverHintOtp}</span> (auto-received)
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-400 mt-2">
                      Enter the 6-digit verification code sent to your phone.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleVerifyOtp()}
                  className="w-full py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                >
                  {isLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Verify &amp; Login</span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
                  <span>Didn't receive code?</span>
                  {isResendActive ? (
                    <button
                      onClick={handleResend}
                      className="font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  ) : (
                    <span className="font-medium text-slate-400">
                      Resend in {countdown}s
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Secondary CTA */}
          <div className="pt-8 mt-8 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500 mb-2">
              Are you a real estate professional?
            </p>
            <button
              onClick={() => onNavigateRoute('/agent/login')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5 text-blue-600" />
              <span>Become an Agent / Agent Portal →</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
