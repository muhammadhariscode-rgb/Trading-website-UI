import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage({ onNavigate }) {
  const { login, demoLogin, resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isForgotMode) {
        if (!email.trim()) {
          throw new Error('Please enter your email to receive password reset instructions.');
        }
        const tempPass = await resetPassword(email);
        setResetMessage(`Temporary password generated: ${tempPass}. You can now sign in.`);
        setIsForgotMode(false);
      } else {
        if (!email.trim() || !password.trim()) {
          throw new Error('Please enter both your email and password.');
        }
        await login(email, password, rememberMe);
        onNavigate('terminal');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoSignIn = (demoEmail = 'demo@sharkstruefind.com') => {
    demoLogin(demoEmail);
    onNavigate('terminal');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-8 bg-slate-50">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-slate-200/90 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        
        {/* Left Column: Visual Showcase & Trust Badges */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-8 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none"></div>

          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black shadow-md">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                </svg>
              </div>
              <span className="font-extrabold tracking-tight text-lg text-white">SHARKS TRUEFIND</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-white mb-3">
              Institutional-grade market execution at your fingertips.
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Login to access real-time Fibonacci signal overlays, multi-timeframe horizon matrices, and algorithmic NASDAQ order execution.
            </p>

            {/* Live Signal Graphic Card */}
            <div className="mt-8 bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 backdrop-blur-sm space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  TSLA · Realtime NASDAQ
                </div>
                <span className="font-mono text-emerald-400 font-bold">$138.45 (+2.40%)</span>
              </div>
              <div className="p-2.5 bg-emerald-950/60 border border-emerald-500/30 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400 text-xs">▲</span>
                  <div>
                    <span className="text-[11px] font-bold text-emerald-300 block">FIBONACCI BUY FLASH</span>
                    <span className="text-[10px] text-emerald-500">Target $143.20 (Active)</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-slate-300 uppercase px-1.5 py-0.5 bg-emerald-900/50 rounded">
                  Confirmed
                </span>
              </div>
            </div>
          </div>

          {/* Testimonial / Security footer */}
          <div className="pt-8 border-t border-slate-800/80 mt-8">
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=faces"
                alt="Alex Vance"
                className="w-10 h-10 rounded-full border border-blue-400 object-cover"
              />
              <div>
                <p className="text-xs font-bold text-white">Alex Vance</p>
                <p className="text-[11px] text-slate-400">Quantitative Portfolio Lead · Vanguard Alpha</p>
              </div>
            </div>
            <p className="text-[11px] text-slate-300 italic mt-2">
              "The Fibonacci and EMA multi-timeframe integration gives our desk an unmatched edge in high-volatility sessions."
            </p>
          </div>

        </div>

        {/* Right Column: Interactive Login Form */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
          
          <div className="max-w-md w-full mx-auto space-y-6">
            
            {/* Header Titles */}
            <div>
              <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block mb-1">
                SECURE AUTHENTICATION
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {isForgotMode ? 'Reset Your Password' : 'Sign in to Terminal'}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {isForgotMode
                  ? 'Enter your institutional email to generate a secure recovery passcode.'
                  : 'Enter your credentials or use the 1-click demo account below.'}
              </p>
            </div>

            {/* 1-Click Demo Login Box (Highlight for easy testing) */}
            {!isForgotMode && (
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/90 rounded-2xl p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping"></span>
                      <span className="text-xs font-bold text-blue-950">1-Click Demo Account</span>
                    </div>
                    <p className="text-[11px] text-blue-700 mt-0.5">
                      <strong className="font-mono">demo@sharkstruefind.com</strong> (Alex Vance, $128k balance)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDemoSignIn('demo@sharkstruefind.com')}
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-sm transition whitespace-nowrap cursor-pointer"
                  >
                    ⚡ Instant Login
                  </button>
                </div>
              </div>
            )}

            {/* Error Message Alert */}
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-3.5 text-xs flex items-start gap-2.5">
                <svg className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <div className="font-medium">{error}</div>
              </div>
            )}

            {/* Reset Success Message */}
            {resetMessage && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3.5 text-xs flex items-start gap-2.5">
                <svg className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <div className="font-semibold">{resetMessage}</div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              
              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Institutional Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                      <polyline points="22,6 12,13 2,6"></polyline>
                    </svg>
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="demo@sharkstruefind.com"
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-slate-900 transition"
                  />
                </div>
              </div>

              {/* Password */}
              {!isForgotMode && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Security Password
                    </label>
                    <button
                      type="button"
                      onClick={() => { setIsForgotMode(true); setError(''); }}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 transition cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                      </svg>
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-slate-900 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition cursor-pointer"
                    >
                      {showPassword ? (
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                          <line x1="1" y1="1" x2="23" y2="23"></line>
                        </svg>
                      ) : (
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                          <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Remember me */}
              {!isForgotMode && (
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs text-slate-600 font-medium">Keep me authenticated on this device</span>
                  </label>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <svg className="w-4 h-4 animate-spin text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Authenticating Terminal...</span>
                  </>
                ) : (
                  <span>{isForgotMode ? 'Send Reset Passcode' : 'Sign In to Sharks TrueFind'}</span>
                )}
              </button>

            </form>

            {/* Back to sign in / or Switch to Register */}
            {isForgotMode ? (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => { setIsForgotMode(false); setError(''); }}
                  className="text-xs font-semibold text-slate-600 hover:text-blue-600 transition"
                >
                  ← Back to Sign In
                </button>
              </div>
            ) : (
              <div className="text-center pt-2 space-y-3">
                <p className="text-xs text-slate-600">
                  Don't have an institutional account yet?{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('register')}
                    className="font-bold text-blue-600 hover:text-blue-700 transition cursor-pointer"
                  >
                    Create Free Account (+$100k Demo) →
                  </button>
                </p>

                {/* Second VIP Quick Demo option */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Want VIP Fund Manager access?</span>
                  <button
                    type="button"
                    onClick={() => handleDemoSignIn('sarah@sharkstruefind.com')}
                    className="font-bold text-emerald-600 hover:text-emerald-700 transition cursor-pointer"
                  >
                    Login as Sarah ($485k VIP)
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
