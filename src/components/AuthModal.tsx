import React, { useState } from 'react';
import { X, User, Phone, Mail, CheckCircle2, ShieldCheck } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: { name: string; email: string; phone?: string }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  if (!isOpen) return null;

  const [authMode, setAuthMode] = useState<'otp' | 'email'>('otp');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) return;
    setOtpStep(true);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    onLoginSuccess({
      name: name || 'Investor User',
      email: `${phoneNumber}@99hectares.com`,
      phone: `+91 ${phoneNumber}`
    });
    onClose();
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    onLoginSuccess({
      name: name || email.split('@')[0],
      email: email,
    });
    onClose();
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

          {/* Toggle between Phone OTP and Email */}
          <div className="flex rounded-lg bg-slate-100 p-1 mb-5 text-xs font-semibold">
            <button
              onClick={() => { setAuthMode('otp'); setOtpStep(false); }}
              className={`flex-1 py-1.5 rounded-md transition ${
                authMode === 'otp' ? 'bg-white shadow-xs text-blue-600' : 'text-slate-600'
              }`}
            >
              Mobile OTP
            </button>
            <button
              onClick={() => setAuthMode('email')}
              className={`flex-1 py-1.5 rounded-md transition ${
                authMode === 'email' ? 'bg-white shadow-xs text-blue-600' : 'text-slate-600'
              }`}
            >
              Email Login
            </button>
          </div>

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
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="98765 43210"
                      className="w-full px-3 py-2 rounded-r-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition shadow cursor-pointer text-xs"
                >
                  Get One-Time Password (OTP)
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3.5 text-xs animate-in fade-in">
                <div className="p-2.5 bg-blue-50 rounded-lg text-blue-800 text-[11px] text-center">
                  OTP sent to +91 {phoneNumber} (Demo code: <strong>1234</strong>)
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Enter 4-Digit OTP</label>
                  <input
                    type="text"
                    required
                    maxLength={4}
                    value={otpValue}
                    onChange={(e) => setOtpValue(e.target.value)}
                    placeholder="1234"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-center tracking-widest text-lg font-bold focus:outline-none focus:border-blue-600"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition shadow cursor-pointer text-xs"
                >
                  Verify &amp; Sign In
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
              <div>
                <label className="block text-slate-600 font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Vikram Malhotra"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </div>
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
              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition shadow cursor-pointer text-xs"
              >
                Sign In with Email
              </button>
            </form>
          )}

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Encrypted with bank-grade 256-bit SSL</span>
          </div>

        </div>

      </div>
    </div>
  );
};
