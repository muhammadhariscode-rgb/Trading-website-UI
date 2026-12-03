import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchLiveQuote } from '../services/marketApi';

export default function HomePage({ onNavigate }) {
  const { currentUser, demoLogin } = useAuth();

  const handleLaunchTerminal = (sym = 'TSLA') => {
    onNavigate('terminal', sym);
  };

  const handleInstantDemo = () => {
    demoLogin('demo@sharkstruefind.com');
    onNavigate('terminal', 'TSLA');
  };

  const [liveTickers, setLiveTickers] = useState([
    { symbol: 'TSLA', name: 'Tesla Inc', price: '$138.45', change: '+2.40%', isUp: true },
    { symbol: 'NVDA', name: 'Nvidia Corp', price: '$142.80', change: '+5.12%', isUp: true },
    { symbol: 'AAPL', name: 'Apple Inc', price: '$234.10', change: '+1.15%', isUp: true },
    { symbol: 'MSFT', name: 'Microsoft Corp', price: '$428.90', change: '-0.35%', isUp: false },
    { symbol: 'AMZN', name: 'Amazon.com', price: '$212.50', change: '+1.80%', isUp: true },
    { symbol: 'GOOGL', name: 'Alphabet Inc', price: '$184.20', change: '+2.10%', isUp: true },
    { symbol: 'KO', name: 'Coca-Cola', price: '$62.50', change: '+0.75%', isUp: true },
    { symbol: 'PLTR', name: 'Palantir', price: '$68.40', change: '+4.20%', isUp: true }
  ]);

  useEffect(() => {
    const symbols = ['TSLA', 'NVDA', 'AAPL', 'MSFT', 'AMZN', 'GOOGL', 'KO', 'PLTR'];
    symbols.forEach(async (sym) => {
      try {
        const q = await fetchLiveQuote(sym);
        if (q && q.price) {
          setLiveTickers((prev) =>
            prev.map((item) =>
              item.symbol === sym
                ? {
                    ...item,
                    price: `$${q.price.toFixed(2)}`,
                    change: q.changePercent,
                    isUp: q.isUp
                  }
                : item
            )
          );
        }
      } catch {
        // keep fallback
      }
    });
  }, []);

  const workspaces = [
    {
      id: 'terminal',
      badge: 'LIVE CHARTS',
      title: 'Real-Time Chart Terminal',
      description: 'Inspect live stock and crypto candlesticks with interactive zoom, pan, multi-timeframe views, and instant strategy analysis.',
      accent: 'from-blue-600 to-indigo-600',
      cta: 'Open Live Terminal →'
    },
    {
      id: 'technical',
      badge: 'TECHNICAL SUITE',
      title: 'Technical Analysis Dashboard',
      description: 'Track market momentum, trend direction, volatility ranges, and clear support/resistance zones in one clean view.',
      accent: 'from-slate-800 to-blue-900',
      cta: 'Open Technical Dashboard →'
    },
    {
      id: 'fundamental',
      badge: 'FUNDAMENTAL SUITE',
      title: 'Fundamental & Value Dashboard',
      description: 'Evaluate company profitability, balance-sheet strength, growth consistency, and fair-value margin of safety.',
      accent: 'from-emerald-600 to-teal-700',
      cta: 'Open Fundamental Dashboard →'
    }
  ];

  const capabilities = [
    {
      badge: 'REAL FEEDS',
      title: 'Live Market Candles',
      description: 'Real historical and live price feeds for US stocks and major crypto pairs with instant chart switching.'
    },
    {
      badge: '7-PILLAR SCORE',
      title: 'Company Quality Audit',
      description: 'Instant 0–100 financial health score covering profitability, solvency, growth, and fair valuation.'
    },
    {
      badge: 'MULTI-HORIZON',
      title: 'Timeframe Alignment',
      description: 'Cross-check 4H, Daily, Weekly, Monthly, and Yearly market direction before making a decision.'
    },
    {
      badge: 'SIGNAL RADAR',
      title: 'Watchlist & Alerts',
      description: 'Bookmark your favorite stocks and receive clear Buy, Hold, or Caution status updates in real time.'
    },
    {
      badge: 'TARGET TRACKER',
      title: 'Saved Strategy Monitor',
      description: 'Save your own targets and stop-loss levels — the system tracks live prices and reports Success or Fail automatically.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-blue-100">

      {/* 1. MODERN HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24 border-b border-slate-200 bg-gradient-to-b from-white via-slate-50 to-slate-100">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[420px] bg-gradient-to-tr from-blue-400/10 via-indigo-400/10 to-emerald-400/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold mb-6 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>SHARKS TRUEFIND · UNIFIED MARKET INTELLIGENCE SUITE</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-950 tracking-tight max-w-5xl mx-auto leading-[1.08]">
            Clarity for Every <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 bg-clip-text text-transparent">Market Move</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            One clean workspace combining live stock &amp; crypto charts, technical trend dashboards, and fundamental company health scores — built for fast, confident decisions.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <button
              onClick={() => handleLaunchTerminal('TSLA')}
              className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/25 transition flex items-center gap-2 cursor-pointer"
            >
              <span>Launch Live Terminal</span>
              <span className="text-blue-200">→</span>
            </button>

            <button
              onClick={() => onNavigate('technical', 'TSLA')}
              className="px-5 py-3.5 bg-slate-900 hover:bg-black active:scale-95 text-white font-bold text-sm rounded-xl shadow transition cursor-pointer"
            >
              Technical Dashboard
            </button>

            <button
              onClick={() => onNavigate('fundamental', 'AAPL')}
              className="px-5 py-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-sm rounded-xl shadow transition cursor-pointer"
            >
              Fundamental Dashboard
            </button>

            {!currentUser && (
              <button
                onClick={handleInstantDemo}
                className="px-5 py-3.5 bg-white hover:bg-slate-100 active:scale-95 text-slate-800 border border-slate-300 font-bold text-sm rounded-xl shadow-2xs transition cursor-pointer"
              >
                ⚡ 1-Click Demo ($128k)
              </button>
            )}
          </div>

          {/* 3-WORKSPACE LAUNCH HUB */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5 max-w-6xl mx-auto text-left">
            {workspaces.map((ws) => (
              <div
                key={ws.id}
                onClick={() => onNavigate(ws.id)}
                className="group bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-lg hover:border-blue-300 transition cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <span className={`inline-block text-[10px] font-black uppercase tracking-wider text-white px-2.5 py-1 rounded-lg bg-gradient-to-r ${ws.accent}`}>
                    {ws.badge}
                  </span>
                  <h3 className="text-lg font-black text-slate-950 mt-4 group-hover:text-blue-700 transition">
                    {ws.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {ws.description}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 text-xs font-bold text-blue-600 group-hover:translate-x-1 transition">
                  {ws.cta}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. LIVE MARKET PULSE TAPE */}
      <section className="bg-white border-b border-slate-200 py-3.5 overflow-hidden">
        <div className="flex items-center gap-8 overflow-x-auto no-scrollbar px-6 max-w-[1680px] mx-auto">
          <span className="text-xs font-black uppercase tracking-wider text-slate-400 shrink-0 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            LIVE MARKETS
          </span>
          <div className="flex items-center gap-6 shrink-0">
            {liveTickers.map((ticker) => (
              <div
                key={ticker.symbol}
                onClick={() => handleLaunchTerminal(ticker.symbol)}
                className="flex items-center gap-2.5 cursor-pointer hover:bg-slate-50 px-2.5 py-1 rounded-lg transition"
              >
                <span className="text-xs font-bold text-slate-900">{ticker.symbol}</span>
                <span className="text-xs font-mono font-semibold text-slate-600">{ticker.price}</span>
                <span
                  className={`text-[11px] font-bold font-mono px-1.5 py-0.2 rounded ${
                    ticker.isUp ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                  }`}
                >
                  {ticker.change}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SHARKS 7-PILLAR VALUE AUDIT SPOTLIGHT */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-14">
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-10 border border-blue-500/30 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>SHARKS 7-PILLAR QUALITY AUDIT · LIVE FINANCIALS</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                Instant 7-Pillar Company Health Scorecard
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                Check any US stock in seconds. Our proprietary 7-pillar engine evaluates profitability, cash solvency, multi-year growth consistency, and fair market value from live financial feeds.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Profitability</span>
                  <span className="text-sm font-black font-mono text-emerald-400">Strong</span>
                  <span className="text-[9px] text-slate-500 block">Capital Return</span>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Solvency</span>
                  <span className="text-sm font-black font-mono text-emerald-400">Healthy</span>
                  <span className="text-[9px] text-slate-500 block">Balance Sheet</span>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Margins</span>
                  <span className="text-sm font-black font-mono text-emerald-400">High</span>
                  <span className="text-[9px] text-slate-500 block">Pricing Power</span>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Valuation</span>
                  <span className="text-sm font-black font-mono text-amber-400">Fair Value</span>
                  <span className="text-[9px] text-slate-500 block">Safety Margin</span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onNavigate('buffett')}
                  className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-xs rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer"
                >
                  <span>Open 7-Pillar Value Audit</span>
                  <span>→</span>
                </button>
                <button
                  onClick={() => onNavigate('markets')}
                  className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition border border-slate-700 cursor-pointer"
                >
                  Browse All Live Shares
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-900/90 border border-slate-700/80 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <span className="text-xs font-bold text-white block">Live Audit Snapshot</span>
                  <span className="text-[10px] text-slate-400 font-mono">AAPL · Apple Inc.</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Passed 6/7 Pillars
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Return on Equity:</span>
                  <span className="font-mono font-bold text-emerald-400">147.2% ✓</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Net Profit Margin:</span>
                  <span className="font-mono font-bold text-emerald-400">27.6% ✓</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Competitive Strength:</span>
                  <span className="font-mono font-bold text-emerald-400">Wide Ecosystem ✓</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-400">Overall Rating:</span>
                  <span className="font-mono font-black text-amber-300">ACCUMULATE ON DIP</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PLATFORM CAPABILITIES */}
      <section className="py-16 lg:py-24 max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
            BUILT FOR CLARITY
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mt-3">
            Everything You Need in One Platform
          </h2>
          <p className="text-sm text-slate-600 mt-3 leading-relaxed">
            No clutter, no guesswork — clean live charts, verified financial data, and instant portfolio practice.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
          {capabilities.map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md hover:border-blue-300 transition flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  {item.badge}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-4 mb-2">{item.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{item.description}</p>
              </div>
              <button
                onClick={() => handleLaunchTerminal('TSLA')}
                className="mt-6 pt-4 border-t border-slate-100 text-left text-xs text-blue-600 font-bold hover:underline cursor-pointer"
              >
                Explore Now →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 5. MEMBERSHIP PLANS */}
      <section className="py-16 bg-slate-100/70 border-y border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
              MEMBERSHIP PLANS
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mt-3">
              Simple Plans for Every Investor
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">STARTER</span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">Free Forever</h3>
                <div className="mt-4 mb-6">
                  <span className="text-3xl font-black font-mono text-slate-950">$0</span>
                  <span className="text-xs text-slate-500 ml-1">/ month</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-600 mb-6">
                  <li>✓ Unlimited Saved Strategy Tracking</li>
                  <li>✓ Live US Stock &amp; Crypto Charts</li>
                  <li>✓ Technical &amp; Fundamental Dashboards</li>
                  <li>✓ Instant Watchlist Bookmarks</li>
                </ul>
              </div>
              <button
                onClick={() => onNavigate('register')}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Get Started Free
              </button>
            </div>

            <div className="bg-gradient-to-b from-slate-900 to-slate-950 rounded-2xl p-6 text-white border-2 border-blue-500 shadow-xl relative flex flex-col justify-between">
              <span className="absolute -top-3 right-6 bg-blue-600 text-white font-bold text-[10px] uppercase px-2.5 py-0.5 rounded-full shadow">
                MOST POPULAR
              </span>
              <div>
                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">PRO DESK</span>
                <h3 className="text-xl font-bold text-white mt-1">Active Investor</h3>
                <div className="mt-4 mb-6">
                  <span className="text-3xl font-black font-mono text-white">$29</span>
                  <span className="text-xs text-slate-400 ml-1">/ month (Free in Demo)</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300 mb-6">
                  <li>✓ Everything in Starter</li>
                  <li>✓ Full 7-Pillar Company Value Audits</li>
                  <li>✓ Multi-Timeframe Signal Alignment</li>
                  <li>✓ Custom Price &amp; Zone Alerts</li>
                </ul>
              </div>
              <button
                onClick={handleInstantDemo}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
              >
                ⚡ Try Pro Demo ($128k)
              </button>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">ENTERPRISE</span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">Institutional Desk</h3>
                <div className="mt-4 mb-6">
                  <span className="text-3xl font-black font-mono text-slate-950">$199</span>
                  <span className="text-xs text-slate-500 ml-1">/ month</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-600 mb-6">
                  <li>✓ Unlimited Custom Strategy Alerts</li>
                  <li>✓ Priority Real-Time Data Feeds</li>
                  <li>✓ Dedicated Team Signal Admin</li>
                  <li>✓ Multi-User Workspace Access</li>
                </ul>
              </div>
              <button
                onClick={() => { demoLogin('sarah@sharkstruefind.com'); onNavigate('terminal'); }}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Launch Enterprise Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-10 px-6 text-xs text-slate-500">
        <div className="max-w-[1680px] mx-auto flex flex-wrap items-center justify-between gap-6">
          <span className="font-bold text-slate-900 text-sm">SHARKS TRUEFIND</span>
          <div className="flex flex-wrap items-center gap-6 text-slate-500">
            <button onClick={() => onNavigate('home')} className="hover:text-slate-900 cursor-pointer">Home</button>
            <button onClick={() => onNavigate('terminal')} className="hover:text-slate-900 cursor-pointer">Live Terminal</button>
            <button onClick={() => onNavigate('technical')} className="hover:text-slate-900 cursor-pointer">Technical</button>
            <button onClick={() => onNavigate('fundamental')} className="hover:text-slate-900 cursor-pointer">Fundamental</button>
            <button onClick={() => onNavigate('buffett')} className="hover:text-slate-900 cursor-pointer">Value Audit</button>
          </div>
          <p className="text-slate-400">© 2026 Sharks TrueFind · Market Intelligence Suite</p>
        </div>
      </footer>
    </div>
  );
}
