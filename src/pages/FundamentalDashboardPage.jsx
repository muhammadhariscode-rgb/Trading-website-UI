import React, { useState, useEffect } from 'react';
import FormulaTooltip from '../components/FormulaTooltip';
import { fetchStockBuffettAudit } from '../services/buffettApi';

const FUNDAMENTAL_PRESETS = [
  'AAPL', 'MSFT', 'NVDA', 'TSLA', 'GOOGL', 'AMZN', 'META', 'KO', 'AXP', 'BAC', 'AMD', 'PLTR'
];

export default function FundamentalDashboardPage({ onNavigate, initialSymbol = 'AAPL' }) {
  const [activeSymbol, setActiveSymbol] = useState(initialSymbol || 'AAPL');
  const [searchInput, setSearchInput] = useState('');
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (initialSymbol) setActiveSymbol(initialSymbol);
  }, [initialSymbol]);

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    fetchStockBuffettAudit(activeSymbol)
      .then((res) => {
        if (mounted) setData(res);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [activeSymbol]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    setActiveSymbol(searchInput.trim().toUpperCase());
    setSearchInput('');
  };

  // Derived fundamental ratios from live audit stats
  const eps = data && data.stats.pe > 0 ? data.price / data.stats.pe : data ? data.price * 0.04 : 0;
  const pegRatio = data && data.stats.epsGrowth5Y > 0 && data.stats.pe > 0
    ? data.stats.pe / data.stats.epsGrowth5Y
    : 0;
  const bookValuePerShare = data && data.stats.roe > 0 ? (eps / (data.stats.roe / 100)) : eps * 4.5;
  const grahamNumber = eps > 0 && bookValuePerShare > 0 ? Math.sqrt(22.5 * eps * bookValuePerShare) : 0;
  const earningsYield = data && data.stats.pe > 0 ? (100 / data.stats.pe) : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 lg:p-8 animate-in fade-in duration-150">
      <div className="max-w-[1680px] mx-auto space-y-6">

        {/* Hero Header */}
        <div className="bg-gradient-to-r from-slate-950 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-500/30 relative overflow-hidden">
          <div className="absolute -top-20 -right-16 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-500/40">
                  FUNDAMENTAL ANALYSIS DASHBOARD · VALUATION & QUALITY ENGINE
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Fundamental Analysis Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
                Live company valuation, profitability, solvency, and multi-year growth checks. Hover the <strong>?</strong> badge on any card to verify the live market values analyzed.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('technical', activeSymbol)}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black rounded-xl transition cursor-pointer shadow-sm"
              >
                Switch to Technical Dashboard →
              </button>
              <button
                onClick={() => onNavigate('buffett', activeSymbol)}
                className="px-4 py-2.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/40 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                7-Pillar Value Audit
              </button>
            </div>
          </div>
        </div>

        {/* Ticker Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {FUNDAMENTAL_PRESETS.map((sym) => (
              <button
                key={sym}
                onClick={() => setActiveSymbol(sym)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
                  activeSymbol === sym
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {sym}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearch} className="flex items-center gap-1.5">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Audit ticker (e.g. JPM)..."
              className="w-44 px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              Load Financials
            </button>
          </form>
        </div>

        {isLoading && (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs font-bold text-slate-600">
              Loading fundamental financial statements & valuation models for {activeSymbol}...
            </p>
          </div>
        )}

        {!isLoading && data && (
          <div className="space-y-6">

            {/* Executive Valuation Banner */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {data.industry} · Market Cap ${(data.marketCap / 1000).toFixed(1)}B
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-950 mt-0.5">
                      {data.symbol} <span className="text-base font-semibold text-slate-500">· {data.name}</span>
                    </h2>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Live Price</span>
                    <span className="text-3xl font-black font-mono text-slate-950">${data.price.toFixed(2)}</span>
                  </div>
                </div>

                <div className={`mt-5 p-4 rounded-2xl border ${data.isApproved ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-amber-50 border-amber-300 text-amber-950'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase tracking-wider">Fundamental Verdict</span>
                    <span className="text-xs font-mono font-black px-2.5 py-0.5 rounded-lg bg-white/80 border border-slate-200">
                      Score: {data.totalScore} / 100
                    </span>
                  </div>
                  <p className="text-sm font-bold mt-1">{data.verdict}</p>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Intrinsic Valuation Summary</span>
                    <h3 className="text-base font-bold text-slate-900">Fair Value vs Market Price</h3>
                  </div>
                  <FormulaTooltip
                    title="Intrinsic Value & Margin of Safety"
                    formula="FairValue = EPS × clamp(14..32, 0.4×ROE + 0.3×NetMargin + 10) | MoS% = ((FairValue − Price) / Price) × 100"
                    params="Target: Margin of Safety ≥ 0% (Discounted)"
                    description="Estimates intrinsic worth from normalized earnings power and compares it against the live share price."
                  />
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Market Price</span>
                    <span className="text-lg font-black font-mono text-slate-900">${data.price.toFixed(2)}</span>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                    <span className="text-[10px] font-bold text-blue-600 uppercase block">Intrinsic Value</span>
                    <span className="text-lg font-black font-mono text-blue-700">${data.intrinsicValue.toFixed(2)}</span>
                  </div>
                  <div className={`border rounded-xl p-3 ${data.marginOfSafety >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
                    <span className="text-[10px] font-bold uppercase block opacity-75">Margin of Safety</span>
                    <span className={`text-lg font-black font-mono ${data.marginOfSafety >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {data.marginOfSafety >= 0 ? '+' : ''}{data.marginOfSafety}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 1: 4 Valuation Method Cards */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">Valuation Models & Multiples</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

                {/* P/E Ratio */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-emerald-300 transition">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Earnings Multiple</span>
                      <h4 className="text-sm font-bold text-slate-900">P/E Ratio (TTM)</h4>
                    </div>
                    <FormulaTooltip
                      title="Price-to-Earnings (P/E) Ratio"
                      formula="P/E = Current Share Price / Earnings Per Share (EPS TTM)"
                      params="Value Benchmark: ≤ 25.0x"
                      description="Shows how many dollars investors pay for $1 of annual net profit. Lower multiples indicate more conservative valuation."
                    />
                  </div>
                  <div className="text-3xl font-black font-mono text-slate-900 mt-2">
                    {data.stats.pe > 0 ? `${data.stats.pe.toFixed(1)}x` : 'N/A'}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100">
                    Implied EPS (TTM): <strong className="font-mono text-slate-800">${eps.toFixed(2)}</strong>
                  </p>
                </div>

                {/* PEG Ratio */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-emerald-300 transition">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Growth-Adjusted Value</span>
                      <h4 className="text-sm font-bold text-slate-900">PEG Ratio</h4>
                    </div>
                    <FormulaTooltip
                      title="Price/Earnings-to-Growth (PEG)"
                      formula="PEG = (P/E Ratio) / (5-Year Annual EPS Growth %)"
                      params="Undervalued < 1.0 | Fair 1.0–2.0 | Expensive > 2.0"
                      description="Balances a company's earnings multiple against its multi-year profit growth rate."
                    />
                  </div>
                  <div className={`text-3xl font-black font-mono mt-2 ${pegRatio > 0 && pegRatio <= 1.5 ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {pegRatio > 0 ? `${pegRatio.toFixed(2)}x` : 'N/A'}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100">
                    {pegRatio > 0 && pegRatio <= 1.5 ? 'Attractively priced relative to earnings growth.' : 'Growth premium already priced in.'}
                  </p>
                </div>

                {/* Defensive Fair Value */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-emerald-300 transition">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Defensive Fair Price</span>
                      <h4 className="text-sm font-bold text-slate-900">Conservative Fair Value</h4>
                    </div>
                    <FormulaTooltip
                      title="Conservative Fair Value"
                      inputs={`EPS: $${eps.toFixed(2)} | Book Value/Sh: $${bookValuePerShare.toFixed(2)} | Live Price: $${data.price.toFixed(2)}`}
                      description="Evaluates a conservative price ceiling using live earnings per share and book equity values."
                    />
                  </div>
                  <div className="text-3xl font-black font-mono text-blue-700 mt-2">
                    {grahamNumber > 0 ? `$${grahamNumber.toFixed(2)}` : 'N/A'}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100">
                    Est. Book Value/Sh: <strong className="font-mono text-slate-800">${bookValuePerShare.toFixed(2)}</strong>
                  </p>
                </div>

                {/* Earnings Yield */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-emerald-300 transition">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Bond Comparison</span>
                      <h4 className="text-sm font-bold text-slate-900">Earnings Yield</h4>
                    </div>
                    <FormulaTooltip
                      title="Earnings Yield Formula"
                      formula="Earnings Yield = (EPS / Share Price) × 100 = (1 / P/E) × 100"
                      params="Benchmark: Compare vs 10Y Treasury Yield (~4.2%)"
                      description="Inverse of the P/E ratio — tells you the annual percentage profit yield earned per dollar invested in the stock."
                    />
                  </div>
                  <div className="text-3xl font-black font-mono text-emerald-700 mt-2">
                    {earningsYield > 0 ? `${earningsYield.toFixed(2)}%` : 'N/A'}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100">
                    Spread vs 4.2% Risk-Free Rate: <strong className="font-mono text-slate-800">{(earningsYield - 4.2).toFixed(2)}%</strong>
                  </p>
                </div>

              </div>
            </div>

            {/* Section 2: 6 Profitability, Quality & Growth Cards */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">Profitability, Moat & Balance Sheet Health</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[
                  {
                    tag: 'Capital Efficiency',
                    title: 'Return on Equity (ROE)',
                    val: `${data.stats.roe.toFixed(1)}%`,
                    pass: data.stats.roe >= 15,
                    bench: '>= 15.0%',
                    formula: 'ROE = (Net Income / Average Shareholders\' Equity) × 100',
                    params: 'Quality Benchmark: ≥ 15% Sustained ROE',
                    desc: 'Measures how efficiently management turns shareholder equity into net profits.'
                  },
                  {
                    tag: 'Pricing Power Moat',
                    title: 'Net Profit Margin',
                    val: `${data.stats.netMargin.toFixed(1)}%`,
                    pass: data.stats.netMargin >= 15,
                    bench: '>= 15.0%',
                    formula: 'Net Margin = (Net Income / Total Revenue) × 100',
                    params: 'Wide Moat Benchmark: ≥ 15% Net Margin',
                    desc: 'Shows how much of every dollar in sales flows through to bottom-line profit after all costs and taxes.'
                  },
                  {
                    tag: 'Core Operations',
                    title: 'Operating Margin',
                    val: `${data.stats.operatingMargin.toFixed(1)}%`,
                    pass: data.stats.operatingMargin >= 15,
                    bench: '>= 15.0%',
                    formula: 'Operating Margin = (Operating Income (EBIT) / Revenue) × 100',
                    params: 'Benchmark: ≥ 15% Operating Margin',
                    desc: 'Evaluates core business profitability before interest and tax structure effects.'
                  },
                  {
                    tag: 'Balance Sheet Solvency',
                    title: 'Current Ratio',
                    val: `${data.stats.currentRatio.toFixed(2)}x`,
                    pass: data.stats.currentRatio >= 1.2,
                    bench: '>= 1.50x',
                    formula: 'Current Ratio = Total Current Assets / Total Current Liabilities',
                    params: 'Healthy Liquidity: ≥ 1.20x – 1.50x',
                    desc: 'Tests whether short-term cash and receivables can comfortably cover upcoming 12-month obligations.'
                  },
                  {
                    tag: 'Earnings Compounding',
                    title: '5-Year EPS Growth (CAGR)',
                    val: `${data.stats.epsGrowth5Y.toFixed(1)}%`,
                    pass: data.stats.epsGrowth5Y >= 8,
                    bench: '>= 8.0%',
                    formula: 'EPS CAGR = ((EPS_Year5 / EPS_Year0)^(1/5) − 1) × 100',
                    params: 'Benchmark: ≥ 8.0% Annualized Growth',
                    desc: 'Tracks the annualized compounding speed of per-share earnings over the past 5 years.'
                  },
                  {
                    tag: 'Top-Line Demand',
                    title: '5-Year Revenue Growth (CAGR)',
                    val: `${data.stats.revGrowth5Y.toFixed(1)}%`,
                    pass: data.stats.revGrowth5Y >= 6,
                    bench: '>= 6.0%',
                    formula: 'Revenue CAGR = ((Rev_Year5 / Rev_Year0)^(1/5) − 1) × 100',
                    params: 'Benchmark: ≥ 6.0% Annualized Expansion',
                    desc: 'Measures durable top-line customer demand expansion across market cycles.'
                  }
                ].map((item) => (
                  <div key={item.title} className={`bg-white rounded-2xl border p-5 shadow-2xs transition ${item.pass ? 'border-emerald-200 hover:border-emerald-400' : 'border-rose-200 hover:border-rose-400'}`}>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400">{item.tag}</span>
                        <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${item.pass ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-rose-100 text-rose-800 border-rose-300'}`}>
                          {item.pass ? 'STRONG' : 'WATCH'}
                        </span>
                        <FormulaTooltip
                          title={item.title}
                          formula={item.formula}
                          params={item.params}
                          description={item.desc}
                        />
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between">
                      <span className={`text-3xl font-black font-mono ${item.pass ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {item.val}
                      </span>
                      <span className="text-xs font-mono text-slate-500">Target: {item.bench}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
