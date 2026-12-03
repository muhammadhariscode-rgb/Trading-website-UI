import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSignals } from '../context/SignalsContext';
import UserProfileMenu from './UserProfileMenu';

export default function Navbar({ activePage, setActivePage, onOpenTrade }) {
  const { currentUser, demoLogin } = useAuth();
  const { bookmarks, setIsAdminModalOpen } = useSignals();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'terminal', label: 'Live Terminal', badge: 'LIVE' },
    { id: 'technical', label: 'Technical', badge: 'TECH' },
    { id: 'fundamental', label: 'Fundamental', badge: 'FUND' },
    { id: 'buffett', label: 'Value Audit', badge: '7-PILLAR' },
    { id: 'signals', label: 'Market Signals' },
    { id: 'bookmarks', label: 'Bookmarks', count: bookmarks.length },
    { id: 'markets', label: 'Markets' },
    { id: 'pricing', label: 'Pricing' }
  ];

  const handleNavClick = (id) => {
    setActivePage(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40 shadow-xs transition-all">
      <div className="max-w-[1680px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        
        {/* Brand / Logo */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 group cursor-pointer focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 to-blue-500 flex items-center justify-center text-white font-bold shadow-md shadow-blue-500/20 group-hover:scale-105 transition">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
              </svg>
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-black tracking-tight text-slate-900 text-base">SHARKS</span>
                <span className="font-black tracking-tight text-blue-600 text-base">TRUEFIND</span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  LIVE API
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium block leading-none">
                Market Intelligence Suite
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 ml-4">
            {navLinks.map((link) => {
              const isActive = activePage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.count !== undefined && (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-mono">
                      {link.count}
                    </span>
                  )}
                  {link.badge && (
                    <span className="text-[9px] font-bold px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded-full border border-emerald-300 animate-pulse">
                      {link.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Actions / Auth Controls */}
        <div className="flex items-center gap-2.5">
          
          {/* Quick Admin Signal Trigger */}
          <button
            onClick={() => setIsAdminModalOpen(true)}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow-xs cursor-pointer"
            title="Dispatch Buy/Sell signal as Admin"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>⚡ Signal Admin</span>
          </button>

          {/* Quick Demo Pill (Shown when logged out) */}
          {!currentUser && (
            <button
              onClick={() => demoLogin('demo@sharkstruefind.com')}
              className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold transition cursor-pointer"
              title="One-click test with Demo Account ($128k balance)"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>⚡ 1-Click Demo Login</span>
            </button>
          )}

          {/* If Logged In: Show Profile Dropdown */}
          {currentUser ? (
            <div className="flex items-center gap-2">
              {activePage !== 'terminal' && (
                <button
                  onClick={() => handleNavClick('terminal')}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold rounded-lg transition"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="20" x2="18" y2="10"></line>
                    <line x1="12" y1="20" x2="12" y2="4"></line>
                    <line x1="6" y1="20" x2="6" y2="14"></line>
                  </svg>
                  <span>Open Terminal</span>
                </button>
              )}
              <UserProfileMenu onQuickTrade={onOpenTrade} />
            </div>
          ) : (
            /* If Logged Out: Show Prominent Log In & Get Started Buttons */
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setActivePage('login')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200/90 active:scale-98 text-slate-800 text-xs font-bold rounded-xl transition cursor-pointer border border-slate-200"
              >
                Sign In
              </button>

              <button
                onClick={() => setActivePage('register')}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-98 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 transition flex items-center gap-1.5 cursor-pointer"
              >
                <span>Get Started Free</span>
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>
            </div>
          )}

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileMenuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </>
              ) : (
                <>
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </>
              )}
            </svg>
          </button>

        </div>

      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-2 animate-in fade-in duration-150">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center justify-between ${
                activePage === link.id
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{link.label}</span>
              <div className="flex items-center gap-1.5">
                {link.count !== undefined && (
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-mono">
                    {link.count}
                  </span>
                )}
                {link.badge && (
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                    {link.badge}
                  </span>
                )}
              </div>
            </button>
          ))}

          {!currentUser && (
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              <button
                onClick={() => { demoLogin('demo@sharkstruefind.com'); setMobileMenuOpen(false); }}
                className="w-full py-2 px-3 text-xs font-bold text-emerald-700 bg-emerald-50 rounded-lg border border-emerald-200 text-center"
              >
                ⚡ 1-Click Demo Login ($128k)
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => { setActivePage('login'); setMobileMenuOpen(false); }}
                  className="py-2.5 text-xs font-bold text-slate-800 bg-slate-100 rounded-xl text-center"
                >
                  Sign In
                </button>
                <button
                  onClick={() => { setActivePage('register'); setMobileMenuOpen(false); }}
                  className="py-2.5 text-xs font-bold text-white bg-blue-600 rounded-xl text-center shadow"
                >
                  Open Account
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
