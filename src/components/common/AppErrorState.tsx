import React from 'react';
import { WifiOff, ServerCrash, Clock, RefreshCw, Home, ArrowLeft } from 'lucide-react';

export type ErrorVariant = '500' | 'network' | 'unavailable';

interface AppErrorStateProps {
  variant?: ErrorVariant;
  title?: string;
  description?: string;
  onRetry?: () => void;
  onNavigateHome?: () => void;
}

const ERROR_CONFIG: Record<
  ErrorVariant,
  {
    code: string;
    heading: string;
    body: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeBg: string;
  }
> = {
  '500': {
    code: '500 · SERVER ERROR',
    heading: 'Something went wrong on our end',
    body: 'We encountered an unexpected issue while processing your request. Our engineering team has been alerted—please try again shortly.',
    icon: ServerCrash,
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  network: {
    code: 'CONNECTION ERROR',
    heading: 'Unable to reach 99 Hectares servers',
    body: 'Please check your internet connection or VPN/firewall settings and retry.',
    icon: WifiOff,
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  unavailable: {
    code: '503 · SERVICE UNAVAILABLE',
    heading: 'Service temporarily unavailable',
    body: 'Our servers are undergoing brief maintenance or experiencing high demand. Please wait a moment and try again.',
    icon: Clock,
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
  },
};

export const AppErrorState: React.FC<AppErrorStateProps> = ({
  variant = '500',
  title,
  description,
  onRetry,
  onNavigateHome,
}) => {
  const cfg = ERROR_CONFIG[variant];
  const Icon = cfg.icon;

  return (
    <div className="min-h-[460px] flex items-center justify-center p-6 bg-[#f8fafc]">
      <div className="max-w-lg w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-lg text-center space-y-5">
        <div className="flex items-center justify-center">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${cfg.badgeBg}`}>
            <Icon className="w-3.5 h-3.5" />
            <span>{cfg.code}</span>
          </span>
        </div>

        <div className="w-16 h-16 rounded-2xl bg-[#0A1526] text-amber-400 flex items-center justify-center mx-auto shadow-md">
          <Icon className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-extrabold tracking-[0.2em] uppercase text-slate-400">
            99 HECTARES
          </p>
          <h2 className="font-serif text-2xl font-bold text-slate-900">
            {title || cfg.heading}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
            {description || cfg.body}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => (onRetry ? onRetry() : window.location.reload())}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#0A1526] hover:bg-[#132542] text-white text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
            <span>Try Again</span>
          </button>

          {onNavigateHome ? (
            <button
              type="button"
              onClick={onNavigateHome}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Back to Homepage</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => window.history.back()}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Go Back</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
