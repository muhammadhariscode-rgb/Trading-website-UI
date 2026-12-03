import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSignals } from '../context/SignalsContext';
import FormulaTooltip from '../components/FormulaTooltip';
import {
  fetchStockBuffettAudit,
  FINNHUB_API_KEY,
  FINNHUB_SECRET_KEY
} from '../services/buffettApi';

const BUFFETT_PILLAR_FORMULAS = {
  roe: {
    formula: 'ROE = (Net Income / Shareholders\' Equity) × 100',
    params: 'Score: ≥20% (15 pts) | ≥15% (12 pts) | ≥10% (6 pts)'
  },
  moat: {
    formula: 'Net Profit Margin = (Net Income / Total Revenue) × 100',
    params: 'Score: ≥20% (15 pts) | ≥12% (10 pts) | ≥6% (5 pts)'
  },
  liquidity: {
    formula: 'Current Ratio = Total Current Assets / Total Current Liabilities',
    params: 'Score: ≥1.50 (15 pts) | ≥1.00 (10 pts)'
  },
  growth: {
    formula: 'EPS CAGR (5Y) = ((EPS_5 / EPS_0)^(1/5) − 1) × 100',
    params: 'Score: ≥15% (15 pts) | ≥8% (12 pts) | >0% (6 pts)'
  },
  pe: {
    formula: 'P/E Ratio = Current Share Price / Earnings Per Share (TTM)',
    params: 'Score: ≤18x (20 pts) | ≤26x (15 pts) | ≤38x (8 pts)'
  },
  opMargin: {
    formula: 'Operating Margin = (Operating Income (EBIT) / Revenue) × 100',
    params: 'Score: ≥22% (10 pts) | ≥14% (8 pts) | ≥8% (4 pts)'
  },
  revGrowth: {
    formula: 'Revenue CAGR (5Y) = ((Rev_5 / Rev_0)^(1/5) − 1) × 100',
    params: 'Score: ≥10% (10 pts) | ≥5% (7 pts) | >0% (4 pts)'
  }
};

export default function BuffettPage({ onNavigate, initialSymbol = 'TSLA' }) {
  const { addToast } = useAuth();
  const { toggleBookmark, isBookmarked, dispatchAdminSignal } = useSignals();

  const [activeSymbol, setActiveSymbol] = useState(initialSymbol || 'TSLA');
  const [searchInput, setSearchInput] = useState('');
  const [stockData, setStockData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (initialSymbol) {
      setActiveSymbol(initialSymbol);
    }
  }, [initialSymbol]);

  const presetStocks = [
    { symbol: 'TSLA', label: 'TSLA · Tesla', note: 'Growth vs Value' },
    { symbol: 'AAPL', label: 'AAPL · Apple', note: "Buffett's #1 Holding" },
    { symbol: 'KO', label: 'KO · Coca-Cola', note: 'Legendary Moat' },
    { symbol: 'AXP', label: 'AXP · American Express', note: 'Financial Network' },
    { symbol: 'BAC', label: 'BAC · Bank of America', note: 'Deep Value Banking' },
    { symbol: 'NVDA', label: 'NVDA · Nvidia', note: 'AI Moat vs P/E' },
    { symbol: 'MSFT', label: 'MSFT · Microsoft', note: 'Enterprise Cloud Moat' },
    { symbol: 'AMZN', label: 'AMZN · Amazon', note: 'AWS Cash Generation' },
    { symbol: 'GOOGL', label: 'GOOGL · Alphabet', note: 'Search Monopoly Moat' },
    { symbol: 'META', label: 'META · Meta Platforms', note: 'High Operating Margins' },
    { symbol: 'AMD', label: 'AMD · Micro Devices', note: 'Semiconductor Growth' },
    { symbol: 'PLTR', label: 'PLTR · Palantir', note: 'Defense & AI Software' }
  ];

  useEffect(() => {
    let isMounted = true;
    async function executeAudit() {
      setIsLoading(true);
      try {
        const data = await fetchStockBuffettAudit(activeSymbol);
        if (isMounted) {
          setStockData(data);
        }
      } catch {
        if (isMounted) {
          addToast(`Failed to load data for ${activeSymbol}`, 'error');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    executeAudit();
    return () => {
      isMounted = false;
    };
  }, [activeSymbol, addToast]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    const clean = searchInput.trim().toUpperCase();
    setActiveSymbol(clean);
    setSearchInput('');
  };

  const handleBroadcastSignal = () => {
    if (!stockData) return;

    if (stockData.action === 'BUY') {
      dispatchAdminSignal(stockData.symbol, {
        action: 'BUY',
        targetPrice: stockData.intrinsicValue || (stockData.price * 1.10).toFixed(2),
        stopLoss: (stockData.price * 0.94).toFixed(2),
        type: 'Warren Buffett Value & Moat Buy Signal',
        confidence: stockData.totalScore,
        reason: `Warren Buffett Strategy Approved: ${stockData.verdict}. ROE is ${stockData.stats.roe.toFixed(1)}% with strong pricing moat.`
      });
    } else {
      dispatchAdminSignal(stockData.symbol, {
        action: 'SELL',
        targetPrice: stockData.intrinsicValue || (stockData.price * 0.85).toFixed(2),
        stopLoss: (stockData.price * 1.05).toFixed(2),
        type: 'Warren Buffett Valuation Warning / Exit Signal',
        confidence: stockData.totalScore,
        reason: `Warren Buffett Strategy Caution: ${stockData.verdict}. Overvaluation or insufficient margin of safety.`
      });
    }

    // Ensure it is bookmarked so user sees it in Bookmarks tab
    if (!isBookmarked(stockData.symbol)) {
      toggleBookmark(stockData.symbol);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 lg:p-8 animate-in fade-in duration-150">
      <div className="max-w-[1680px] mx-auto space-y-8">
        
        {/* Top Header & Finnhub Connection Status */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-amber-500/30 relative overflow-hidden">
          
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-600/50">
                  SHARKS 7-PILLAR VALUE AUDIT · LIVE FINANCIALS
                </span>
                <span className="text-[11px] font-mono text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                  LIVE FINNHUB API CONNECTED
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                7-Pillar Company Value Audit
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
                Proprietary 7-pillar financial health scorecard. Automatically evaluates Return on Equity, Pricing Power, Balance Sheet Solvency, Growth Consistency, and Fair Value Margin of Safety.
              </p>

              {/* API Credential Indicator */}
              <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  API Key: <code className="text-amber-300 bg-slate-900 px-1.5 py-0.5 rounded">{FINNHUB_API_KEY.substring(0, 10)}...{FINNHUB_API_KEY.substring(FINNHUB_API_KEY.length - 6)}</code>
                </span>
                <span>·</span>
                <span>Secret: <code className="text-amber-300 bg-slate-900 px-1.5 py-0.5 rounded">{FINNHUB_SECRET_KEY}</code></span>
              </div>
            </div>

            {/* Value Principle Summary Pill */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-4 max-w-sm backdrop-blur-sm">
              <p className="text-xs text-amber-200 leading-relaxed">
                Focus on durable businesses with high capital efficiency, healthy balance sheets, and a clear margin of safety relative to fair market value.
              </p>
              <div className="mt-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-right">
                — Sharks TrueFind Quality Standard
              </div>
            </div>
          </div>

        </div>

        {/* Search Bar & Berkshire Core Holdings Selector */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            
            {/* Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase mr-1">
                Featured Core Watchlist:
              </span>
              {presetStocks.map((p) => (
                <button
                  key={p.symbol}
                  onClick={() => setActiveSymbol(p.symbol)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    activeSymbol === p.symbol
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <span>{p.label}</span>
                </button>
              ))}
            </div>

            {/* Custom Ticker Search */}
            <form onSubmit={handleSearch} className="flex items-center gap-2 min-w-[260px]">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Audit any ticker (e.g. MSFT, GOOGL, AMZN)..."
                  className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono font-bold text-slate-900 uppercase"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </div>
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Audit Stock
              </button>
            </form>

          </div>
        </div>

        {/* Loading Spinner */}
        {isLoading && (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
            <svg className="w-8 h-8 animate-spin text-amber-500 mx-auto" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-xs font-bold text-slate-600">
              Querying Finnhub live financial feeds & calculating 7-Pillar Warren Buffett Score for {activeSymbol}...
            </p>
          </div>
        )}

        {/* Main Buffett Scorecard & Intrinsic Value Overview */}
        {!isLoading && stockData && (
          <div className="space-y-6 animate-in fade-in duration-200">
            
            {/* Top Score & Value Banner */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Asset Info & Verdict */}
              <div
                className={`lg:col-span-8 rounded-3xl p-6 sm:p-8 border-2 transition-all flex flex-col justify-between ${
                  stockData.isApproved
                    ? 'bg-gradient-to-br from-white via-emerald-50/40 to-emerald-50/20 border-emerald-400 shadow-md shadow-emerald-500/10'
                    : 'bg-gradient-to-br from-white via-rose-50/40 to-rose-50/20 border-rose-400 shadow-md shadow-rose-500/10'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200/80">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="text-3xl font-black text-slate-950 tracking-tight">
                          {stockData.symbol}
                        </span>
                        <span className="text-sm font-semibold text-slate-600">{stockData.name}</span>
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                          {stockData.industry}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 mt-1 block">
                        Market Cap: ${(stockData.marketCap / 1000).toFixed(1)}B USD
                      </span>
                    </div>

                    {/* Stock Price */}
                    <div className="text-right">
                      <span className="text-xs text-slate-400 font-bold block uppercase">Live Market Price</span>
                      <div className="flex items-baseline justify-end gap-2">
                        <span className="text-3xl font-black font-mono text-slate-900">
                          ${stockData.price.toFixed(2)}
                        </span>
                        <span
                          className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                            stockData.changePercent >= 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {stockData.changePercent >= 0 ? '+' : ''}{stockData.changePercent.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* The Official Warren Buffett Verdict Box */}
                  <div className="my-6">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                      SHARKS 7-PILLAR VALUE VERDICT
                    </span>
                    <div
                      className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
                        stockData.isApproved
                          ? 'bg-emerald-500/15 border-emerald-400 text-emerald-950'
                          : 'bg-rose-500/15 border-rose-400 text-rose-950'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-black text-white ${
                          stockData.isApproved ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      >
                        {stockData.isApproved ? '✓' : '!'}
                      </div>
                      <div>
                        <div className="text-base font-black tracking-tight">
                          {stockData.verdict}
                        </div>
                        <p className="text-xs mt-1 text-slate-700 leading-relaxed">
                          {stockData.isApproved
                            ? `${stockData.symbol} passes our strict economic moat and return on equity benchmarks with strong shareholder capital compounding.`
                            : `${stockData.symbol} exhibits either high valuation multiples or insufficient margin of safety relative to our conservative value criteria.`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Integration Actions */}
                <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleBroadcastSignal}
                      className={`px-4 py-2.5 font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-2 cursor-pointer ${
                        stockData.isApproved
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-rose-600 hover:bg-rose-700 text-white'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                      <span>
                        Broadcast {stockData.action} Signal to Bookmarks Radar
                      </span>
                    </button>

                    <button
                      onClick={() => toggleBookmark(stockData.symbol)}
                      className={`px-3.5 py-2.5 font-bold text-xs rounded-xl border transition cursor-pointer flex items-center gap-1.5 ${
                        isBookmarked(stockData.symbol)
                          ? 'bg-amber-50 text-amber-900 border-amber-300'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
                      }`}
                    >
                      <span className={isBookmarked(stockData.symbol) ? 'text-amber-500' : 'text-slate-400'}>★</span>
                      <span>{isBookmarked(stockData.symbol) ? 'Bookmarked' : 'Add to Bookmarks'}</span>
                    </button>
                  </div>

                  <button
                    onClick={() => onNavigate('terminal')}
                    className="px-3.5 py-2.5 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Open in Chart Terminal →
                  </button>
                </div>

              </div>

              {/* Right Column: Score Meter & Intrinsic Value Comparison */}
              <div className="lg:col-span-4 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-6">
                
                {/* Score Gauge */}
                <div className="text-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    SHARKS COMPOSITE QUALITY SCORE
                  </span>
                  <div className="relative inline-flex items-center justify-center">
                    <div
                      className={`w-32 h-32 rounded-full border-8 flex flex-col items-center justify-center transition-all ${
                        stockData.totalScore >= 75
                          ? 'border-emerald-500 bg-emerald-50/50'
                          : stockData.totalScore >= 60
                          ? 'border-blue-500 bg-blue-50/50'
                          : 'border-rose-500 bg-rose-50/50'
                      }`}
                    >
                      <span className="text-3xl font-black font-mono text-slate-900">
                        {stockData.totalScore}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">/ 100 PTS</span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs font-bold text-slate-700">
                    {stockData.totalScore >= 75
                      ? 'Grade: A · High Moat Champion'
                      : stockData.totalScore >= 60
                      ? 'Grade: B · Moderate Quality'
                      : 'Grade: C/D · High Valuation Caution'}
                  </div>
                </div>

                {/* Intrinsic Value vs Market Price */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                      Intrinsic Value & Margin of Safety
                    </span>
                    <FormulaTooltip
                      title="Buffett Intrinsic Value Formula"
                      formula="FairValue = EPS × clamp(14..32, 0.4×ROE + 0.3×NetMargin + 10) | MoS% = ((FairValue − Price) / Price) × 100"
                      params="Approved: Score ≥ 75 & MoS ≥ −10% (or Score ≥ 65 & MoS ≥ 0%)"
                      description="Calculates intrinsic fair price from normalized earnings power and checks the percentage discount relative to the live market price."
                    />
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Live Market Price:</span>
                    <span className="font-mono font-bold text-slate-900">${stockData.price.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Estimated Fair Value:</span>
                    <span className="font-mono font-bold text-blue-700">${stockData.intrinsicValue.toFixed(2)}</span>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-700">Margin of Safety:</span>
                    <span
                      className={`font-mono font-black text-sm px-2 py-0.5 rounded ${
                        stockData.marginOfSafety >= 0
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-rose-100 text-rose-800 border border-rose-300'
                      }`}
                    >
                      {stockData.marginOfSafety >= 0 ? '+' : ''}{stockData.marginOfSafety}%
                    </span>
                  </div>
                </div>

              </div>

            </div>

            {/* The 7 Warren Buffett Investment Pillars Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                    7-Pillar Quantitative Evaluation Grid ({stockData.symbol})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Detailed breakdown of each fundamental metric evaluated against Sharks TrueFind's 7-pillar quality framework.
                  </p>
                </div>
                <span className="text-xs font-bold font-mono text-slate-500 bg-white px-3 py-1 rounded-xl border border-slate-200">
                  {stockData.pillars.filter(p => p.passed).length} / 7 Pillars Passed
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {stockData.pillars.map((pillar) => (
                  <div
                    key={pillar.id}
                    className={`bg-white rounded-2xl p-5 border shadow-2xs flex flex-col justify-between transition-all ${
                      pillar.passed ? 'border-emerald-200 hover:border-emerald-400' : 'border-rose-200 hover:border-rose-400'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-bold text-slate-900">{pillar.title}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                              pillar.passed
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-rose-100 text-rose-800 border border-rose-300'
                            }`}
                          >
                            {pillar.passed ? 'PASS' : 'FAIL'}
                          </span>
                          <FormulaTooltip
                            title={pillar.title}
                            formula={BUFFETT_PILLAR_FORMULAS[pillar.id]?.formula || `Benchmark: ${pillar.benchmark}`}
                            params={BUFFETT_PILLAR_FORMULAS[pillar.id]?.params || `Max Score: ${pillar.maxScore} pts`}
                            description={pillar.desc}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 my-2 text-center">
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase block">Benchmark</span>
                          <span className="text-xs font-mono font-bold text-slate-600 block mt-0.5">
                            {pillar.benchmark}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase block">Actual</span>
                          <span
                            className={`text-xs font-mono font-black block mt-0.5 ${
                              pillar.passed ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {pillar.actual}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-500 leading-relaxed mt-3">
                        {pillar.desc}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 mt-4 flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>Pillar Score:</span>
                      <strong className="text-slate-800">{pillar.score} / {pillar.maxScore} pts</strong>
                    </div>

                  </div>
                ))}
              </div>
            </div>

            {/* Warren Buffett Investment Principles Educational Guide */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                The Core Principles Behind This Strategy
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                <div className="space-y-1.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
                    1
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">Economic Moat (Pricing Power)</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    A company with a moat possesses a brand, patent, network effect, or cost advantage that competitors cannot duplicate, ensuring high sustained profit margins.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
                    2
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">High Return on Equity (ROE)</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Buffett measures management excellence by how efficiently they reinvest retained earnings to generate incremental profits without loading the balance sheet with debt.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
                    3
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">Margin of Safety</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Never overpay. Even the greatest company in the world will be a poor investment if purchased at an exorbitant multiple. Always buy at or below intrinsic fair value.
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
