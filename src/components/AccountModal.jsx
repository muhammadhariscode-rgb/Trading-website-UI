import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AccountModal() {
  const { currentUser, isAccountModalOpen, setIsAccountModalOpen, updateProfile, logout } = useAuth();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [twoFactor, setTwoFactor] = useState(currentUser?.twoFactorEnabled ?? true);
  const [isSaved, setIsSaved] = useState(false);
  const [prevUserId, setPrevUserId] = useState(currentUser?.id);

  // Sync state if currentUser changes
  if (currentUser && currentUser.id !== prevUserId) {
    setPrevUserId(currentUser.id);
    setName(currentUser.name);
    setPhone(currentUser.phone || '');
    setTwoFactor(currentUser.twoFactorEnabled ?? true);
  }

  if (!isAccountModalOpen || !currentUser) return null;

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile({
      name,
      phone,
      twoFactorEnabled: twoFactor
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={() => setIsAccountModalOpen(false)} />

      {/* Modal Box */}
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-10 transition-all max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 relative">
          <button
            onClick={() => setIsAccountModalOpen(false)}
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>

          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-14 h-14 rounded-full border-2 border-blue-500 object-cover shadow-sm bg-slate-800"
                onError={(e) => {
                  e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentUser.name)}`;
                }}
              />
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-900 rounded-full"></span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold tracking-tight text-white">{currentUser.name}</h3>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  {currentUser.tier}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 font-mono">{currentUser.email} · {currentUser.accountNumber}</p>
            </div>
          </div>
        </div>

        {/* Content Tabs / Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Quick Account Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Portfolio</span>
              <span className="text-sm font-bold font-mono text-slate-900 mt-0.5 block">
                ${currentUser.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Buying Power</span>
              <span className="text-sm font-bold font-mono text-slate-900 mt-0.5 block">
                ${currentUser.buyingPower.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
              <span className="text-[10px] font-semibold text-emerald-700 uppercase tracking-wider block">Unrealized P&L</span>
              <span className="text-sm font-bold font-mono text-emerald-700 mt-0.5 block">
                +${currentUser.unrealizedPnL.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Edit Profile Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b pb-1">
              Personal Information & Trader ID
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Trader Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-3 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Email (Primary ID)</label>
                <input
                  type="email"
                  disabled
                  value={currentUser.email}
                  className="w-full px-3 py-2 text-xs bg-slate-100 border border-slate-200 rounded-lg text-slate-500 cursor-not-allowed font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Account Routing Number</label>
                <input
                  type="text"
                  disabled
                  value={currentUser.accountNumber}
                  className="w-full px-3 py-2 text-xs bg-slate-100 border border-slate-200 rounded-lg text-slate-500 cursor-not-allowed font-mono font-bold"
                />
              </div>
            </div>

            {/* Security Section */}
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b pb-1 pt-2">
              Security & Compliance
            </h4>

            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                  </svg>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Two-Factor Authentication (2FA)</span>
                  <span className="text-[11px] text-slate-500">Require one-time security token upon trade authorization.</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTwoFactor(!twoFactor)}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ${
                  twoFactor ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    twoFactor ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Active Session Info */}
            <div className="text-[11px] text-slate-500 bg-slate-50 rounded-xl p-3 border border-slate-200/80 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-700 block">Current Active Session:</span>
                <span>Chrome 122 · Windows NT 10.0 · IP: 192.168.1.1 (Verified)</span>
              </div>
              <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Active
              </span>
            </div>

            {/* Save Button */}
            <div className="flex items-center justify-between pt-2">
              {isSaved ? (
                <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  Settings Saved!
                </span>
              ) : <span></span>}

              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-sm transition"
              >
                Save Preferences
              </button>
            </div>
          </form>

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 flex items-center justify-between">
          <button
            type="button"
            onClick={logout}
            className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 transition"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Sign Out of Account
          </button>

          <button
            type="button"
            onClick={() => setIsAccountModalOpen(false)}
            className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs rounded-lg transition"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
