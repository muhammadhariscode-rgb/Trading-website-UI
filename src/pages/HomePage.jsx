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

  const features = [
    {
      title: 'Warren Buffett Value Engine',
      description: 'Automated 7-Pillar quantitative model calculating Return on Equity (ROE ≥ 15%), Economic Moats, Solvency, and Intrinsic Value Margin of Safety via Finnhub API.',
      icon: (
        <span className="text-2xl" role="img" aria-label="Buffett">🏛️</span>
      ),
      badge: 'BUFFETT 7-PILLAR'
    },
    {
      title: 'Fibonacci Golden Matrix',
      description: 'Automated 23.6%, 38.2%, 50.0%, 61.8% dynamic retracement levels with visual flash buy/sell signals.',
      icon: (
        <svg className="w-6 h-6 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
          <polyline points="17 6 23 6 23 12"></polyline>
        </svg>
      ),
      badge: 'PRO ALGO'
    },
    {
      title: 'Multi-Timeframe Horizon Matrix',
      description: 'Combine signals across 1 year, 1 month, 1 week, 1 day, and 4 hour candles to eliminate false breakouts.',
      icon: (
        <svg className="w-6 h-6 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7"></rect>
          <rect x="14" y="3" width="7" height="7"></rect>
          <rect x="14" y="14" width="7" height="7"></rect>
          <rect x="3" y="14" width="7" height="7"></rect>
        </svg>
      ),
      badge: 'QUANT CONFLUENCE'
    },
    {
      title: 'Sub-12ms Order Routing',
      description: 'Direct institutional gateway execution. Simulated paper trading accounts with $100,000 buying power.',
      icon: (
        <svg className="w-6 h-6 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
        </svg>
      ),
      badge: 'HIGH SPEED'
    },
    {
      title: 'Bank-Grade Security & 2FA',
      description: '256-Bit SSL encryption, active session inspection, and biometric / two-factor trade authorization.',
      icon: (
        <svg className="w-6 h-6 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
        </svg>
      ),
      badge: 'SECURE'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-blue-100">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-200 bg-gradient-to-b from-white via-slate-50 to-slate-100">
        
        {/* Background decorative glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-blue-400/10 via-indigo-400/10 to-emerald-400/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 relative z-10 text-center">
          
          {/* Top Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold mb-6 shadow-2xs animate-in fade-in slide-in-from-top-2">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
            <span>SHARKS TRUEFIND QUANT TERMINAL · MULTI-TIMEFRAME CONFLUENCE</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-950 tracking-tight max-w-5xl mx-auto leading-[1.1]">
            Next-Generation <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 bg-clip-text text-transparent">Algorithmic Trading</span> & Signal Intelligence
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Harness real-time Fibonacci algorithmic retracements, EMA momentum ribbons, and multi-timeframe confirmation. Trade like institutional quants with zero execution lag.
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <button
              onClick={handleLaunchTerminal}
              className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/25 transition flex items-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="20" x2="18" y2="10"></line>
                <line x1="12" y1="20" x2="12" y2="4"></line>
                <line x1="6" y1="20" x2="6" y2="14"></line>
              </svg>
              <span>Launch Live Terminal</span>
              <span className="text-blue-200">→</span>
            </button>

            {!currentUser ? (
              <>
                <button
                  onClick={handleInstantDemo}
                  className="px-6 py-3.5 bg-emerald-50 hover:bg-emerald-100 active:scale-95 text-emerald-800 border border-emerald-300 font-bold text-sm rounded-xl transition flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>⚡ 1-Click Demo Login</span>
                </button>

                <button
                  onClick={() => onNavigate('register')}
                  className="px-6 py-3.5 bg-white hover:bg-slate-100 active:scale-95 text-slate-800 border border-slate-300 font-bold text-sm rounded-xl shadow-2xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Open Free Account</span>
                  <span className="text-xs text-slate-400 font-normal">(+$100k Demo)</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => onNavigate('terminal')}
                className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow transition cursor-pointer"
              >
                Logged in as {currentUser.name} · Continue to Terminal →
              </button>
            )}
          </div>

          {/* Social Proof Stats */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-8 border-t border-slate-200/80">
            <div>
              <span className="text-2xl sm:text-3xl font-black text-slate-900 font-mono block">$4.8B+</span>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">24h Simulated Volume</span>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-black text-slate-900 font-mono block">&lt;12ms</span>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Execution Latency</span>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-black text-slate-900 font-mono block">120K+</span>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Global Traders</span>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-black text-slate-900 font-mono block">99.98%</span>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Algorithm Uptime</span>
            </div>
          </div>

          {/* Terminal Interactive Showcase Preview */}
          <div className="mt-12 relative max-w-5xl mx-auto rounded-2xl bg-white border border-slate-200/90 shadow-2xl overflow-hidden p-2 sm:p-4 transition hover:border-slate-300">
            <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 bg-slate-50 rounded-xl mb-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-400"></span>
                <span className="w-3 h-3 rounded-full bg-amber-400"></span>
                <span className="w-3 h-3 rounded-full bg-emerald-400"></span>
                <span className="text-xs font-mono font-bold text-slate-600 ml-2">SHARKS TRUEFIND · TSLA (NASDAQ)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  LIVE $138.45 (+2.40%)
                </span>
                <button
                  onClick={handleLaunchTerminal}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 ml-2"
                >
                  Expand Full Terminal →
                </button>
              </div>
            </div>

            {/* Mock Chart Area */}
            <div className="relative h-64 sm:h-80 bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl overflow-hidden p-6 flex flex-col justify-between text-white">
              
              {/* Floating Signal Badges */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 bg-emerald-950/80 border border-emerald-500/40 px-3 py-1.5 rounded-lg text-emerald-300 text-xs font-bold backdrop-blur-sm">
                  <span className="text-emerald-400">▲</span>
                  <span>FIBONACCI BUY FLASH @ $138.45</span>
                  <span className="text-[10px] text-emerald-400 font-mono ml-1.5">PROJECTION $143.20</span>
                </div>
                <div className="flex items-center gap-2 bg-blue-950/80 border border-blue-500/40 px-3 py-1.5 rounded-lg text-blue-300 text-xs font-bold backdrop-blur-sm">
                  <span className="text-blue-400">▲</span>
                  <span>EMA BUY FLASH @ $125.20</span>
                </div>
                <div className="flex items-center gap-2 bg-rose-950/80 border border-rose-500/40 px-3 py-1.5 rounded-lg text-rose-300 text-xs font-bold backdrop-blur-sm">
                  <span className="text-rose-400">▼</span>
                  <span>RSI RESISTANCE @ $141.00</span>
                </div>
              </div>

              {/* Graphic Wave / Candlesticks visualization */}
              <div className="relative flex items-end justify-between h-40 pt-4 px-4">
                {[45, 52, 48, 60, 58, 70, 65, 80, 75, 88, 82, 94, 90, 100, 96, 115, 110, 128].map((h, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 group">
                    <div className="w-0.5 h-6 bg-slate-600 group-hover:bg-blue-400"></div>
                    <div
                      className={`w-2.5 sm:w-4 rounded-sm transition-all duration-300 ${
                        i % 3 === 0 ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                      style={{ height: `${h}px` }}
                    ></div>
                    <div className="w-0.5 h-4 bg-slate-600 group-hover:bg-blue-400"></div>
                  </div>
                ))}
              </div>

              {/* Bottom Quick Overlay */}
              <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-2">
                <span>Multi-Timeframe Horizon: Active (1H + 4H Bullish Alignment)</span>
                <span className="font-mono text-emerald-400 font-bold">Signal Confidence: 94.2%</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. LIVE TICKER CAROUSEL */}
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

      {/* 2.5 DEDICATED WARREN BUFFETT STRATEGY SPOTLIGHT CARD */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-12">
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 text-white rounded-3xl p-6 sm:p-10 border border-amber-500/30 shadow-2xl relative overflow-hidden">
          
          {/* Ambient Glow */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column: Info & Action */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                <span>WARREN BUFFETT VALUE STRATEGY · FINNHUB LIVE API</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                Warren Buffett 7-Pillar Quantitative Audit Card
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                Berkshire Hathaway ki value investing philosophy ko quantitative model me convert kiya gaya hai. Return on Equity (ROE ≥ 15%), Net Margins, Debt Solvency, aur Intrinsic Value Margin of Safety har share ke liye direct Finnhub API se live calculate hota hai.
              </p>

              {/* 4 Pillars Matrix Preview */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Pillar 1: ROE</span>
                  <span className="text-sm font-black font-mono text-emerald-400">≥ 15.0%</span>
                  <span className="text-[9px] text-slate-500 block">Pricing Power</span>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Pillar 2: Solvency</span>
                  <span className="text-sm font-black font-mono text-emerald-400">≥ 1.50x</span>
                  <span className="text-[9px] text-slate-500 block">Current Ratio</span>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Pillar 3: Margin</span>
                  <span className="text-sm font-black font-mono text-emerald-400">≥ 15.0%</span>
                  <span className="text-[9px] text-slate-500 block">Net Profit</span>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Pillar 4: Moat</span>
                  <span className="text-sm font-black font-mono text-amber-400">Discounted</span>
                  <span className="text-[9px] text-slate-500 block">Safety Margin</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onNavigate('buffett')}
                  className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 active:scale-95 text-slate-950 font-black text-xs rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer"
                >
                  <span>🏛️ Launch Warren Buffett Audit Hub</span>
                  <span>→</span>
                </button>
                <button
                  onClick={() => onNavigate('markets')}
                  className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition border border-slate-700 cursor-pointer"
                >
                  View All Live Shares Screener
                </button>
              </div>
            </div>

            {/* Right Column: Live Audit Snapshot Card */}
            <div className="lg:col-span-5 bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🏛️</span>
                  <div>
                    <span className="text-xs font-bold text-white block">Berkshire Live Audit Preview</span>
                    <span className="text-[10px] text-slate-400 font-mono">AAPL · Apple Inc.</span>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Passed 6/7 Pillars
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Return on Equity (ROE):</span>
                  <span className="font-mono font-bold text-emerald-400">147.2% (Pass ✓)</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Net Profit Margin:</span>
                  <span className="font-mono font-bold text-emerald-400">23.9% (Pass ✓)</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Economic Moat Assessment:</span>
                  <span className="font-mono font-bold text-emerald-400">Wide Ecosystem Moat ✓</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-400">Algorithmic Recommendation:</span>
                  <span className="font-mono font-black text-amber-300">ACCUMULATE ON DIP</span>
                </div>
              </div>

              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-200/90 italic">
                "Rule No. 1: Never lose money. Rule No. 2: Never forget rule No. 1." — Warren Buffett
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 3. ALGORITHMIC CAPABILITIES SHOWCASE */}
      <section className="py-20 lg:py-28 max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
            PROPRIETARY QUANTITATIVE ENGINE
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight mt-3">
            Engineered for High-Confluence Trading
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-4 leading-relaxed">
            Eliminate emotional bias and second-guessing. Sharks TrueFind synchronizes multiple quantitative indicators into clean visual trading signals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {features.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md hover:border-blue-300 transition duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                    {item.icon}
                  </div>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                    {item.badge}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{item.description}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-blue-600 font-bold group-hover:underline cursor-pointer" onClick={handleLaunchTerminal}>
                  View in Terminal →
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. ACCOUNT TIERS & PRICING */}
      <section className="py-20 bg-slate-100/70 border-y border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
              TRANSPARENT MEMBERSHIP
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mt-3">
              Designed for Solo Quants & Hedge Funds
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              Every account includes instantaneous paper trading capital to test strategies with zero risk.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            
            {/* Tier 1 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">PAPER TRADER</span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">Free Forever</h3>
                <div className="mt-4 mb-6">
                  <span className="text-3xl font-black font-mono text-slate-950">$0</span>
                  <span className="text-xs text-slate-500 ml-1">/ month</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-600 mb-6">
                  <li className="flex items-center gap-2">✓ $100,000 Simulated Capital</li>
                  <li className="flex items-center gap-2">✓ Real-time NASDAQ Data Feed</li>
                  <li className="flex items-center gap-2">✓ Standard Fibonacci Overlays</li>
                  <li className="flex items-center gap-2">✓ 1-Click Order Execution</li>
                </ul>
              </div>
              <button
                onClick={() => onNavigate('register')}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Get Started Free
              </button>
            </div>

            {/* Tier 2 (Highlighted) */}
            <div className="bg-gradient-to-b from-slate-900 to-slate-950 rounded-2xl p-6 text-white border-2 border-blue-500 shadow-xl relative flex flex-col justify-between">
              <span className="absolute -top-3 right-6 bg-blue-600 text-white font-bold text-[10px] uppercase px-2.5 py-0.5 rounded-full shadow">
                MOST POPULAR
              </span>
              <div>
                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">PRO TRADER</span>
                <h3 className="text-xl font-bold text-white mt-1">Alex Vance Tier</h3>
                <div className="mt-4 mb-6">
                  <span className="text-3xl font-black font-mono text-white">$29</span>
                  <span className="text-xs text-slate-400 ml-1">/ month (Free in Demo)</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300 mb-6">
                  <li className="flex items-center gap-2">✓ Everything in Paper Trader</li>
                  <li className="flex items-center gap-2">✓ Multi-Timeframe Horizon Matrix</li>
                  <li className="flex items-center gap-2">✓ Dynamic Fibonacci Flash Buy/Sell</li>
                  <li className="flex items-center gap-2">✓ Custom Resistance Price Alerts</li>
                  <li className="flex items-center gap-2">✓ 2FA Biometric Authentication</li>
                </ul>
              </div>
              <button
                onClick={() => handleInstantDemo()}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
              >
                ⚡ Try Pro as Alex ($128k Demo)
              </button>
            </div>

            {/* Tier 3 */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">INSTITUTIONAL VIP</span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">Sarah Jenkins Tier</h3>
                <div className="mt-4 mb-6">
                  <span className="text-3xl font-black font-mono text-slate-950">$199</span>
                  <span className="text-xs text-slate-500 ml-1">/ month</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-600 mb-6">
                  <li className="flex items-center gap-2">✓ $485,000+ VIP Trading Line</li>
                  <li className="flex items-center gap-2">✓ Direct Bloomberg & FIX API Gateway</li>
                  <li className="flex items-center gap-2">✓ Dedicated Quantitative Analyst</li>
                  <li className="flex items-center gap-2">✓ Sub-5ms Colocated Order Routing</li>
                </ul>
              </div>
              <button
                onClick={() => { demoLogin('sarah@sharkstruefind.com'); onNavigate('terminal'); }}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Login as Sarah VIP ($485k)
              </button>
            </div>

          </div>

        </div>
      </section>

      {/* 5. CALL TO ACTION BOTTOM BANNER */}
      <section className="py-20 max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-950 rounded-3xl p-8 sm:p-14 text-white text-center shadow-xl relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-4 relative z-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to Upgrade Your Trading Execution?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Open your free institutional account now or launch the full quantitative terminal with instant $100k demo paper capital.
            </p>
            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleLaunchTerminal}
                className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs rounded-xl shadow transition cursor-pointer"
              >
                Launch Terminal Now →
              </button>
              <button
                onClick={() => onNavigate('login')}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition cursor-pointer"
              >
                Sign In to Account
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-10 px-6 text-xs text-slate-500">
        <div className="max-w-[1680px] mx-auto flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
              </svg>
            </div>
            <span className="font-bold text-slate-900 text-sm">SHARKS TRUEFIND TERMINAL</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-slate-500">
            <button onClick={() => onNavigate('home')} className="hover:text-slate-900">Home</button>
            <button onClick={() => onNavigate('terminal')} className="hover:text-slate-900">Live Terminal</button>
            <button onClick={() => onNavigate('login')} className="hover:text-slate-900">Sign In</button>
            <button onClick={() => onNavigate('register')} className="hover:text-slate-900">Open Account</button>
          </div>

          <p className="text-slate-400">
            © 2026 Sharks TrueFind Platform · 256-Bit SSL Secured Institutional Gateway
          </p>
        </div>
      </footer>

    </div>
  );
}
