import React from 'react';
import { Home, ArrowLeft, HardHat, Building2, Compass } from 'lucide-react';

interface NotFoundPageProps {
  attemptedPath?: string;
  onNavigateHome: () => void;
  onGoBack?: () => void;
  onNavigateRoute?: (path: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  attemptedPath,
  onNavigateHome,
  onGoBack,
  onNavigateRoute,
}) => {
  const handleBack = () => {
    if (onGoBack) {
      onGoBack();
      return;
    }
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else {
      onNavigateHome();
    }
  };

  return (
    <section
      aria-labelledby="not-found-heading"
      className="flex-1 bg-[#f8fafc] relative overflow-hidden py-10 sm:py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center"
    >
      {/* Subtle Blueprint Architectural Grid Background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.45]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(30, 58, 138, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(30, 58, 138, 0.05) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      <div className="relative z-10 max-w-5xl w-full mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
        {/* Top Diagonal Construction Caution Strip */}
        <div
          aria-hidden="true"
          className="h-2.5 w-full"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, #facc15 0px, #facc15 14px, #0a1526 14px, #0a1526 28px)',
          }}
        />

        <div className="p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Branding, Copy & Prominent Actions */}
          <div className="lg:col-span-6 space-y-5 text-center lg:text-left order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
              <HardHat className="w-4 h-4 text-amber-600" />
              <span>99 HECTARES · SITE UNDER DEVELOPMENT</span>
            </div>

            {/* Subtle Animated 404 Number */}
            <div className="flex items-center justify-center lg:justify-start gap-2 select-none">
              <span className="font-serif text-6xl sm:text-7xl font-black tracking-tight text-[#0A1526] anim-digit-float">
                4
              </span>
              <span className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-400 text-[#0A1526] font-serif text-5xl sm:text-6xl font-black shadow-md border-2 border-[#0A1526]">
                0
              </span>
              <span className="font-serif text-6xl sm:text-7xl font-black tracking-tight text-[#1853A3] anim-digit-float">
                4
              </span>
            </div>

            <div className="space-y-2.5">
              <h1
                id="not-found-heading"
                className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#1853A3]"
              >
                404 – PAGE NOT FOUND
              </h1>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
                Looks like this property is still under construction!
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed max-w-lg mx-auto lg:mx-0">
                Sorry, the page you're looking for doesn't exist or may have been moved. Our team is
                always building something better.
              </p>
              {attemptedPath && (
                <p className="text-[11px] font-mono text-slate-400 truncate max-w-md mx-auto lg:mx-0">
                  Requested path: {attemptedPath}
                </p>
              )}
            </div>

            {/* Prominent Primary Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                type="button"
                onClick={onNavigateHome}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#0A1526] hover:bg-[#132542] text-white text-sm font-bold shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4 text-amber-400" />
                <span>Back to Homepage</span>
              </button>

              <button
                type="button"
                onClick={handleBack}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0A1526] text-sm font-bold shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Go Back</span>
              </button>
            </div>

            {/* Helpful Quick Routes */}
            {onNavigateRoute && (
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={() => onNavigateRoute('/buy')}
                  className="hover:text-[#1853A3] font-semibold flex items-center gap-1 transition cursor-pointer"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Buy Properties</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateRoute('/projects')}
                  className="hover:text-[#1853A3] font-semibold flex items-center gap-1 transition cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Explore Projects</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateRoute('/insights')}
                  className="hover:text-[#1853A3] font-semibold transition cursor-pointer"
                >
                  Market Insights
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Animated SVG Construction Site Scene */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="rounded-2xl bg-gradient-to-b from-slate-50 via-blue-50/40 to-amber-50/40 border border-slate-200/80 p-3 sm:p-4 shadow-inner">
              <svg
                viewBox="0 0 520 380"
                role="img"
                aria-label="Animated construction site with tower crane, partially constructed building, excavator, construction workers, warning lights, and safety cones"
                className="w-full h-auto"
              >
                <defs>
                  <pattern
                    id="cautionTape"
                    width="16"
                    height="16"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                  >
                    <rect width="8" height="16" fill="#facc15" />
                    <rect x="8" width="8" height="16" fill="#0f172a" />
                  </pattern>
                </defs>

                {/* Sky Clouds */}
                <g fill="#e2e8f0" opacity="0.65">
                  <rect x="38" y="42" width="64" height="16" rx="8" />
                  <rect x="52" y="34" width="36" height="14" rx="7" />
                  <rect x="360" y="52" width="76" height="16" rx="8" />
                  <rect x="378" y="44" width="42" height="14" rx="7" />
                </g>

                {/* Ground Foundation */}
                <rect x="16" y="330" width="488" height="28" rx="8" fill="#cbd5e1" />
                <rect x="24" y="324" width="472" height="10" rx="5" fill="#94a3b8" />

                {/* Tower Crane (Background Left) */}
                <g>
                  {/* Crane Mast */}
                  <rect x="92" y="72" width="16" height="254" fill="#0a1526" />
                  <rect x="95" y="72" width="10" height="254" fill="#1e3a8a" opacity="0.4" />
                  {/* Lattice cross-bars */}
                  <path
                    d="M92 95 L108 115 M108 95 L92 115 M92 135 L108 155 M108 135 L92 155 M92 175 L108 195 M108 175 L92 195 M92 215 L108 235 M108 215 L92 235 M92 255 L108 275 M108 255 L92 275"
                    stroke="#facc15"
                    strokeWidth="2.5"
                  />
                  {/* Operator Cab & Counterweight */}
                  <rect x="84" y="54" width="32" height="22" rx="4" fill="#eab308" />
                  <rect x="44" y="56" width="42" height="16" rx="3" fill="#0a1526" />
                  <rect x="34" y="52" width="18" height="20" rx="2" fill="#475569" />
                  {/* Crane Horizontal Boom */}
                  <rect x="82" y="48" width="235" height="12" rx="3" fill="#eab308" />
                  <path d="M100 22 L82 48 M100 22 L290 48 M100 22 L44 56" stroke="#0a1526" strokeWidth="3" />
                  <polygon points="94,48 100,18 106,48" fill="#0a1526" />

                  {/* Blinking Warning Beacon on Crane Peak */}
                  <circle cx="100" cy="14" r="7" fill="#f59e0b" opacity="0.3" className="anim-beacon-blink" />
                  <circle cx="100" cy="14" r="4" fill="#ef4444" className="anim-beacon-blink" />

                  {/* Swinging Crane Cable & Hook + Girder */}
                  <g className="anim-crane-swing">
                    <rect x="242" y="58" width="18" height="8" rx="2" fill="#0a1526" />
                    <g className="anim-hook-bob">
                      <line x1="251" y1="66" x2="251" y2="148" stroke="#334155" strokeWidth="2.5" />
                      <path d="M251 148 C256 148 258 156 251 158 C246 159 245 154 247 152" fill="none" stroke="#0a1526" strokeWidth="3" strokeLinecap="round" />
                      {/* Suspended Concrete Beam */}
                      <rect x="218" y="160" width="66" height="20" rx="3" fill="#1853A3" />
                      <rect x="218" y="160" width="66" height="5" fill="#facc15" />
                      <text x="251" y="175" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold" fontFamily="sans-serif">
                        99H
                      </text>
                    </g>
                  </g>
                </g>

                {/* Partially Constructed Building (Right) */}
                <g>
                  {/* Main Concrete Frame */}
                  <rect x="305" y="148" width="146" height="176" rx="4" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
                  {/* Lower Finished Storey */}
                  <rect x="315" y="252" width="126" height="64" fill="#1e3a8a" />
                  <rect x="328" y="264" width="24" height="28" rx="2" fill="#93c5fd" />
                  <rect x="366" y="264" width="24" height="28" rx="2" fill="#93c5fd" />
                  <rect x="404" y="264" width="24" height="28" rx="2" fill="#93c5fd" />
                  {/* Middle Under-Work Storey */}
                  <rect x="315" y="196" width="126" height="48" fill="#cbd5e1" />
                  <rect x="328" y="206" width="24" height="26" rx="2" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />
                  <rect x="366" y="206" width="24" height="26" rx="2" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />
                  <rect x="404" y="206" width="24" height="26" rx="2" fill="#f8fafc" stroke="#94a3b8" strokeDasharray="4 2" strokeWidth="1.5" />
                  {/* Exposed Steel Rebar Columns on Top Roof */}
                  <line x1="316" y1="148" x2="316" y2="120" stroke="#475569" strokeWidth="3.5" />
                  <line x1="355" y1="148" x2="355" y2="124" stroke="#475569" strokeWidth="3.5" />
                  <line x1="398" y1="148" x2="398" y2="118" stroke="#475569" strokeWidth="3.5" />
                  <line x1="440" y1="148" x2="440" y2="126" stroke="#475569" strokeWidth="3.5" />
                  <rect x="305" y="144" width="146" height="8" rx="2" fill="#eab308" />

                  {/* Scaffolding Bars */}
                  <line x1="458" y1="164" x2="458" y2="324" stroke="#334155" strokeWidth="2.5" />
                  <line x1="472" y1="164" x2="472" y2="324" stroke="#334155" strokeWidth="2.5" />
                  <line x1="451" y1="200" x2="478" y2="200" stroke="#64748b" strokeWidth="2" />
                  <line x1="451" y1="252" x2="478" y2="252" stroke="#64748b" strokeWidth="2" />
                </g>

                {/* Animated Yellow Excavator (Front Left) */}
                <g>
                  {/* Excavator Arm + Bucket */}
                  <g className="anim-excavator-arm">
                    <path
                      d="M174 282 L208 236 L236 264"
                      fill="none"
                      stroke="#eab308"
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M234 264 L250 274 L244 290 L226 284 Z"
                      fill="#0a1526"
                    />
                  </g>
                  {/* Cab Body */}
                  <rect x="128" y="256" width="54" height="44" rx="6" fill="#eab308" />
                  <rect x="148" y="264" width="26" height="20" rx="3" fill="#0f172a" />
                  <rect x="152" y="268" width="18" height="12" rx="2" fill="#bfdbfe" />
                  {/* Tracks */}
                  <rect x="122" y="298" width="66" height="26" rx="13" fill="#0f172a" />
                  <circle cx="136" cy="311" r="6" fill="#64748b" />
                  <circle cx="155" cy="311" r="6" fill="#64748b" />
                  <circle cx="174" cy="311" r="6" fill="#64748b" />
                </g>

                {/* Worker #1 wearing safety helmet (inspecting blueprint) */}
                <g className="anim-worker-motion">
                  <rect x="275" y="294" width="14" height="30" rx="4" fill="#1853A3" />
                  <rect x="274" y="274" width="16" height="22" rx="4" fill="#facc15" />
                  <circle cx="282" cy="264" r="8" fill="#fed7aa" />
                  {/* Safety Helmet */}
                  <path d="M273 263 C273 255 291 255 291 263 Z" fill="#eab308" />
                  <rect x="271" y="262" width="22" height="3" rx="1.5" fill="#ca8a04" />
                </g>

                {/* Worker #2 near building */}
                <g className="anim-worker-motion" style={{ animationDelay: '0.7s' }}>
                  <rect x="330" y="298" width="13" height="26" rx="4" fill="#0f172a" />
                  <rect x="329" y="280" width="15" height="20" rx="4" fill="#fb923c" />
                  <circle cx="336.5" cy="271" r="7" fill="#fed7aa" />
                  <path d="M328 270 C328 263 345 263 345 270 Z" fill="#facc15" />
                </g>

                {/* Safety Barrier with Caution Tape & Blinking Beacons */}
                <g>
                  <rect x="205" y="302" width="5" height="24" fill="#475569" />
                  <rect x="262" y="302" width="5" height="24" fill="#475569" />
                  <rect x="196" y="304" width="78" height="12" rx="2" fill="url(#cautionTape)" stroke="#0f172a" strokeWidth="1" />
                  <circle cx="207.5" cy="298" r="4" fill="#f59e0b" className="anim-beacon-blink" />
                  <circle cx="264.5" cy="298" r="4" fill="#f59e0b" className="anim-beacon-blink" />
                </g>

                {/* Road Cones */}
                <g>
                  <polygon points="62,324 72,296 82,324" fill="#f97316" />
                  <rect x="66" y="308" width="12" height="5" fill="#ffffff" />
                  <rect x="58" y="322" width="28" height="4" rx="2" fill="#ea580c" />

                  <polygon points="468,324 477,298 486,324" fill="#f97316" />
                  <rect x="472" y="309" width="10" height="4.5" fill="#ffffff" />
                  <rect x="464" y="322" width="26" height="4" rx="2" fill="#ea580c" />
                </g>

                {/* Floating Construction Dust Particles */}
                <circle cx="242" cy="286" r="4" fill="#94a3b8" className="anim-dust-1" />
                <circle cx="256" cy="294" r="3" fill="#cbd5e1" className="anim-dust-2" />
                <circle cx="232" cy="278" r="3.5" fill="#eab308" className="anim-dust-3" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
