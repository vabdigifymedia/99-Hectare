import React from 'react';
import { PropertyMode } from '../types';

interface FooterProps {
  onSelectMode: (mode: PropertyMode) => void;
  onSelectCity: (cityName: string) => void;
  onOpenEmiCalculator: () => void;
  onOpenGuide: (guideId: string) => void;
  onOpenAbout: () => void;
  onNavigateRoute?: (path: string, params?: Record<string, string>) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectMode,
  onSelectCity,
  onOpenEmiCalculator,
  onOpenGuide,
  onOpenAbout,
  onNavigateRoute,
}) => {
  const handleModeClick = (mode: PropertyMode, path: string) => {
    if (onNavigateRoute) {
      onNavigateRoute(path);
    } else {
      onSelectMode(mode);
    }
  };

  const handleCityClick = (cityName: string) => {
    if (onNavigateRoute) {
      onNavigateRoute('/buy', { location: cityName.toLowerCase() });
    } else {
      onSelectCity(cityName);
    }
  };

  return (
    <footer className="bg-[#050b17] text-slate-400 pt-16 pb-12 border-t border-slate-800" data-purpose="site-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Columns */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-12">
          
          {/* Brand Info */}
          <div className="col-span-2">
            <div className="flex items-baseline space-x-1.5 mb-2">
              <span className="font-serif text-2xl font-bold tracking-tight text-amber-400">99</span>
              <span className="text-lg font-bold tracking-widest text-white uppercase">HECTARES</span>
            </div>
            <p className="text-xs text-slate-400 mb-4 max-w-xs font-medium">
              Better Spaces. Greater Futures.
            </p>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              India's foremost destination for verified residential properties, premium commercial developments, and high-growth land plots.
            </p>
          </div>

          {/* Explore Links */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Explore</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => handleModeClick('Buy', '/buy')} className="hover:text-amber-400 transition text-left cursor-pointer">
                  Buy
                </button>
              </li>
              <li>
                <button onClick={() => handleModeClick('Rent', '/rent')} className="hover:text-amber-400 transition text-left cursor-pointer">
                  Rent
                </button>
              </li>
              <li>
                <button onClick={() => handleModeClick('Projects', '/projects')} className="hover:text-amber-400 transition text-left cursor-pointer">
                  Projects
                </button>
              </li>
              <li>
                <button onClick={() => handleModeClick('Commercial', '/commercial')} className="hover:text-amber-400 transition text-left cursor-pointer">
                  Commercial
                </button>
              </li>
              <li>
                <button onClick={() => handleModeClick('Land', '/land')} className="hover:text-amber-400 transition text-left cursor-pointer">
                  Land
                </button>
              </li>
            </ul>
          </div>

          {/* Locations Links */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Locations</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => handleCityClick('Gurgaon')} className="hover:text-amber-400 transition text-left cursor-pointer">
                  Gurgaon
                </button>
              </li>
              <li>
                <button onClick={() => handleCityClick('Noida')} className="hover:text-amber-400 transition text-left cursor-pointer">
                  Noida
                </button>
              </li>
              <li>
                <button onClick={() => handleCityClick('Delhi')} className="hover:text-amber-400 transition text-left cursor-pointer">
                  Delhi
                </button>
              </li>
              <li>
                <button onClick={() => handleCityClick('Mumbai')} className="hover:text-amber-400 transition text-left cursor-pointer">
                  Mumbai
                </button>
              </li>
              <li>
                <button onClick={() => handleCityClick('Bangalore')} className="hover:text-amber-400 transition text-left cursor-pointer">
                  Bengaluru
                </button>
              </li>
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Resources</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button 
                  onClick={() => onNavigateRoute ? onNavigateRoute('/insights') : onOpenGuide('guide-1')} 
                  className="hover:text-amber-400 transition text-left cursor-pointer"
                >
                  Insights
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigateRoute ? onNavigateRoute('/insights/buying-guide') : onOpenGuide('guide-2')} 
                  className="hover:text-amber-400 transition text-left cursor-pointer"
                >
                  Guides
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigateRoute ? onNavigateRoute('/insights/price-trends') : onOpenGuide('guide-3')} 
                  className="hover:text-amber-400 transition text-left cursor-pointer"
                >
                  Price Trends
                </button>
              </li>
              <li>
                <button onClick={onOpenEmiCalculator} className="hover:text-amber-400 transition text-left cursor-pointer text-amber-300 font-medium">
                  EMI Calculator
                </button>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Portals & Company</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button 
                  onClick={() => onNavigateRoute ? onNavigateRoute('/login') : onOpenAbout()} 
                  className="hover:text-amber-400 transition text-left cursor-pointer"
                >
                  User Login
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigateRoute ? onNavigateRoute('/agent/login') : onOpenAbout()} 
                  className="hover:text-amber-400 transition text-left cursor-pointer text-blue-400 font-semibold"
                >
                  Agent Portal
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigateRoute ? onNavigateRoute('/admin') : onOpenAbout()} 
                  className="hover:text-amber-400 transition text-left cursor-pointer text-amber-400 font-semibold"
                >
                  Admin Portal
                </button>
              </li>
              <li>
                <button onClick={onOpenAbout} className="hover:text-amber-400 transition text-left cursor-pointer">
                  About 99 Hectares
                </button>
              </li>
              <li>
                <button onClick={onOpenAbout} className="hover:text-amber-400 transition text-left cursor-pointer">
                  Terms &amp; Privacy
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar with Socials & Copyright */}
        <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="text-slate-500">© 2026 99 Hectares. All rights reserved.</p>
          
          {/* Social Links */}
          <div className="flex items-center space-x-3 text-slate-400">
            <span className="text-[11px] text-slate-500 mr-1">Follow Us</span>
            
            <a 
              href="https://facebook.com" 
              target="_blank" 
              rel="noreferrer"
              className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center hover:text-white hover:border-slate-700 transition"
              title="Facebook"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.688 5H18V0h-3.808C10.595 0 9 1.583 9 4.615V8z"/></svg>
            </a>

            <a 
              href="https://instagram.com" 
              target="_blank" 
              rel="noreferrer"
              className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center hover:text-white hover:border-slate-700 transition"
              title="Instagram"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
            </a>

            <a 
              href="https://twitter.com" 
              target="_blank" 
              rel="noreferrer"
              className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center hover:text-white hover:border-slate-700 transition"
              title="X (Twitter)"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>

            <a 
              href="https://linkedin.com" 
              target="_blank" 
              rel="noreferrer"
              className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center hover:text-white hover:border-slate-700 transition"
              title="LinkedIn"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
            </a>

            <a 
              href="https://youtube.com" 
              target="_blank" 
              rel="noreferrer"
              className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center hover:text-white hover:border-slate-700 transition"
              title="YouTube"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
            </a>

          </div>
        </div>

      </div>
    </footer>
  );
};
