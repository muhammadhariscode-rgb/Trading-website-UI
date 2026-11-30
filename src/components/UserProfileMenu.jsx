import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function UserProfileMenu({ onQuickTrade }) {
  const {
    currentUser,
    openAuthModal,
    logout,
    demoLogin,
    setIsAccountModalOpen
  } = useAuth();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // If Guest (Logged out)
  if (!currentUser) {
    return (
      <div className="flex items-center gap-2.5">
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-500 text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-slate-400"></span>
          <span>Guest View</span>
        </div>

        <button
          onClick={() => openAuthModal('login')}
          className="px-3.5 py-1.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold rounded-lg shadow-2xs hover:border-slate-400 transition"
        >
          Sign In
        </button>

        <button
          onClick={() => openAuthModal('register')}
          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-semibold rounded-lg shadow-sm transition flex items-center gap-1"
        >
          <span>Open Account</span>
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </div>
    );
  }

  // If Authenticated
  return (
    <div className="flex items-center gap-3" ref={dropdownRef}>
      
      {/* Portfolio Quick Overview */}
      <div className="text-right hidden md:block">
        <div className="flex items-center justify-end gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
            {currentUser.tier}
          </span>
        </div>
        <span className="text-sm font-bold font-mono text-slate-900">
          ${currentUser.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </span>
      </div>

      {/* Quick Trade Button */}
      <button
        onClick={onQuickTrade}
        className="hidden sm:flex px-3 py-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold rounded-lg shadow-sm transition items-center gap-1.5"
      >
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
        </svg>
        <span>Quick Trade</span>
      </button>

      {/* User Avatar & Dropdown Trigger */}
      <div className="relative">
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className={`flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-xl border transition ${
            isDropdownOpen
              ? 'bg-slate-100 border-slate-300 ring-2 ring-blue-500/20'
              : 'bg-white hover:bg-slate-50 border-slate-200 shadow-2xs'
          }`}
        >
          <div className="relative">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-7 h-7 rounded-lg object-cover bg-slate-200 border border-slate-300"
              onError={(e) => {
                e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentUser.name)}`;
              }}
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-white"></span>
          </div>

          <div className="text-left hidden lg:block">
            <span className="text-xs font-bold text-slate-800 leading-none block">
              {currentUser.name}
            </span>
            <span className="text-[10px] font-mono text-slate-400 leading-none mt-0.5 block">
              {currentUser.accountNumber}
            </span>
          </div>

          <svg
            className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
              isDropdownOpen ? 'rotate-180 text-blue-600' : ''
            }`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>

        {/* Dropdown Menu Card */}
        {isDropdownOpen && (
          <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
            
            {/* Header in Menu */}
            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                  {currentUser.tier}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {currentUser.accountNumber}
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900 mt-1.5">{currentUser.name}</p>
              <p className="text-xs text-slate-500 truncate font-mono">{currentUser.email}</p>
            </div>

            {/* Financial Overview in Dropdown */}
            <div className="px-4 py-2.5 bg-slate-50/40 border-b border-slate-100 text-xs">
              <div className="flex justify-between py-1">
                <span className="text-slate-500 font-medium">Net Liquidity</span>
                <span className="font-mono font-bold text-slate-800">
                  ${currentUser.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 font-medium">Buying Power</span>
                <span className="font-mono font-bold text-slate-800">
                  ${currentUser.buyingPower.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 font-medium">Daily P&L</span>
                <span className="font-mono font-bold text-emerald-600">
                  +${currentUser.unrealizedPnL.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Switch Account Section */}
            <div className="px-4 py-2 border-b border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Switch Demo Trader
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    demoLogin('demo@sharkstruefind.com');
                    setIsDropdownOpen(false);
                  }}
                  className={`flex-1 text-[11px] font-semibold py-1 px-2 rounded-lg border transition ${
                    currentUser.email.startsWith('demo')
                      ? 'bg-blue-50 border-blue-300 text-blue-700'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Alex (Pro)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    demoLogin('sarah@sharkstruefind.com');
                    setIsDropdownOpen(false);
                  }}
                  className={`flex-1 text-[11px] font-semibold py-1 px-2 rounded-lg border transition ${
                    currentUser.email.startsWith('sarah')
                      ? 'bg-blue-50 border-blue-300 text-blue-700'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Sarah (VIP)
                </button>
              </div>
            </div>

            {/* Menu Items */}
            <div className="px-2 py-1.5 space-y-0.5 text-xs font-semibold text-slate-700">
              
              <button
                type="button"
                onClick={() => {
                  setIsDropdownOpen(false);
                  setIsAccountModalOpen(true);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-100 transition text-left"
              >
                <svg className="w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <span>Profile & Security Settings</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsDropdownOpen(false);
                  openAuthModal('register');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-100 transition text-left"
              >
                <svg className="w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                <span>Register Another Account</span>
              </button>
            </div>

            {/* Logout Action */}
            <div className="pt-1.5 mt-1 border-t border-slate-100 px-2">
              <button
                type="button"
                onClick={() => {
                  setIsDropdownOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-rose-600 hover:bg-rose-50 transition text-xs font-semibold text-left"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
                <span>Sign Out / Lock Terminal</span>
              </button>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
