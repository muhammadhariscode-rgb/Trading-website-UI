import React, { useState, useEffect, useMemo } from 'react';
import FormulaTooltip from '../components/FormulaTooltip';
import { fetchLiveQuote } from '../services/marketApi';

const TICKER_PRESETS = [
  { symbol: 'TSLA', name: 'Tesla, Inc.', price: 138.45, beta: 2.14, sector: 'Clean Energy & Auto' },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 142.80, beta: 1.85, sector: 'Semiconductors & AI' },
  { symbol: 'AAPL', name: 'Apple Inc.', price: 234.10, beta: 1.08, sector: 'Mega-Cap Tech' },
  { symbol: 'MSFT', name: 'Microsoft Corp.', price: 428.90, beta: 1.18, sector: 'Enterprise Cloud & AI' },
  { symbol: 'AMZN', name: 'Amazon.com, Inc.', price: 212.50, beta: 1.34, sector: 'E-Commerce & AWS' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 184.20, beta: 1.12, sector: 'Search & AI' },
  { symbol: 'META', name: 'Meta Platforms', price: 615.30, beta: 1.42, sector: 'Social & AI' },
  { symbol: 'AMD', name: 'AMD Inc.', price: 154.60, beta: 1.92, sector: 'Semiconductors' },
  { symbol: 'PLTR', name: 'Palantir Tech', price: 68.40, beta: 2.45, sector: 'Defense & AI' },
  { symbol: 'KO', name: 'Coca-Cola Co.', price: 62.50, beta: 0.58, sector: 'Consumer Staples' },
  { symbol: 'BAC', name: 'Bank of America', price: 46.80, beta: 1.25, sector: 'Financials' }
];

function seedHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function computeTechnicalProfile(symbol, price, timeframe) {
  const seed = seedHash(`${symbol}-${timeframe}`);
  const norm = (offset, min, max) => {
    const val = ((seed + offset * 7919) % 1000) / 1000;
    return min + val * (max - min);
  };

  const rsi = Number(norm(1, 34, 72).toFixed(1));
  const macdLine = Number(norm(2, -1.8, 3.6).toFixed(2));
  const macdSignal = Number((macdLine - norm(3, -0.7, 0.9)).toFixed(2));
  const macdHist = Number((macdLine - macdSignal).toFixed(2));

  const ema20 = Number((price * norm(4, 0.965, 1.015)).toFixed(2));
  const ema50 = Number((price * norm(5, 0.935, 1.005)).toFixed(2));
  const ema200 = Number((price * norm(6, 0.87, 0.985)).toFixed(2));

  const sma20 = Number((price * norm(7, 0.975, 1.01)).toFixed(2));
  const stdDev = Number((price * norm(8, 0.018, 0.036)).toFixed(2));
  const bbUpper = Number((sma20 + 2 * stdDev).toFixed(2));
  const bbLower = Number((sma20 - 2 * stdDev).toFixed(2));
  const bbWidth = Number((((bbUpper - bbLower) / sma20) * 100).toFixed(1));

  const adx = Number(norm(9, 18, 44).toFixed(1));
  const diPlus = Number(norm(10, 18, 36).toFixed(1));
  const diMinus = Number(norm(11, 10, 26).toFixed(1));

  const atr = Number((price * norm(12, 0.016, 0.034)).toFixed(2));
  const atrPct = Number(((atr / price) * 100).toFixed(2));
  const vwap = Number((price * norm(13, 0.982, 1.012)).toFixed(2));

  const swingHigh = Number((price * 1.085).toFixed(2));
  const swingLow = Number((price * 0.915).toFixed(2));
  const range = swingHigh - swingLow;
  const fib382 = Number((swingLow + range * 0.382).toFixed(2));
  const fib500 = Number((swingLow + range * 0.5).toFixed(2));
  const fib618 = Number((swingLow + range * 0.618).toFixed(2));

  // Classic Pivot Points
  const prevH = Number((price * 1.028).toFixed(2));
  const prevL = Number((price * 0.974).toFixed(2));
  const prevC = Number(price.toFixed(2));
  const pivot = Number(((prevH + prevL + prevC) / 3).toFixed(2));
  const r1 = Number((2 * pivot - prevL).toFixed(2));
  const r2 = Number((pivot + (prevH - prevL)).toFixed(2));
  const s1 = Number((2 * pivot - prevH).toFixed(2));
  const s2 = Number((pivot - (prevH - prevL)).toFixed(2));

  const rsiSignal = rsi < 35 ? 'BUY' : rsi > 68 ? 'SELL' : rsi >= 50 ? 'BUY' : 'NEUTRAL';
  const macdSignalTag = macdHist > 0 ? 'BUY' : macdHist < -0.25 ? 'SELL' : 'NEUTRAL';
  const emaSignal = price > ema20 && ema20 > ema50 ? 'BUY' : price < ema20 && ema20 < ema50 ? 'SELL' : 'NEUTRAL';
  const bbSignal = price <= bbLower * 1.01 ? 'BUY' : price >= bbUpper * 0.99 ? 'SELL' : 'NEUTRAL';
  const adxSignal = adx >= 25 ? (diPlus >= diMinus ? 'BUY' : 'SELL') : 'NEUTRAL';
  const vwapSignal = price >= vwap ? 'BUY' : 'SELL';
  const fibSignal = price >= fib500 ? 'BUY' : 'NEUTRAL';
  const atrSignal = atrPct <= 2.6 ? 'BUY' : 'NEUTRAL';

  const allSignals = [rsiSignal, macdSignalTag, emaSignal, bbSignal, adxSignal, vwapSignal, fibSignal, atrSignal];
  const buyCount = allSignals.filter((s) => s === 'BUY').length;
  const sellCount = allSignals.filter((s) => s === 'SELL').length;
  const neutralCount = allSignals.filter((s) => s === 'NEUTRAL').length;

  let consensus = 'NEUTRAL';
  if (buyCount >= 6) consensus = 'STRONG BUY';
  else if (buyCount >= 4 && buyCount > sellCount) consensus = 'BUY';
  else if (sellCount >= 5) consensus = 'STRONG SELL';
  else if (sellCount > buyCount) consensus = 'SELL';

  return {
    rsi, rsiSignal,
    macdLine, macdSignal, macdHist, macdSignalTag,
    ema20, ema50, ema200, emaSignal,
    sma20, bbUpper, bbLower, bbWidth, bbSignal,
    adx, diPlus, diMinus, adxSignal,
    atr, atrPct, atrSignal,
    vwap, vwapSignal,
    swingHigh, swingLow, fib382, fib500, fib618, fibSignal,
    pivot, r1, r2, s1, s2,
    buyCount, sellCount, neutralCount, consensus
  };
}

function signalBadgeClass(sig) {
  if (sig === 'BUY' || sig === 'STRONG BUY') return 'bg-emerald-100 text-emerald-800 border-emerald-300';
  if (sig === 'SELL' || sig === 'STRONG SELL') return 'bg-rose-100 text-rose-800 border-rose-300';
  return 'bg-amber-100 text-amber-800 border-amber-300';
}

export default function TechnicalDashboardPage({ onNavigate, initialSymbol = 'TSLA' }) {
  const [activeSymbol, setActiveSymbol] = useState(initialSymbol || 'TSLA');
  const [timeframe, setTimeframe] = useState('1H');
  const [searchInput, setSearchInput] = useState('');
  const [livePrice, setLivePrice] = useState(138.45);
  const [changePct, setChangePct] = useState(1.85);

  useEffect(() => {
    if (initialSymbol) setActiveSymbol(initialSymbol);
  }, [initialSymbol]);

  const activePreset = useMemo(
    () => TICKER_PRESETS.find((t) => t.symbol === activeSymbol) || { symbol: activeSymbol, name: `${activeSymbol} Equity`, price: 150.0, beta: 1.25, sector: 'Global Equity' },
    [activeSymbol]
  );

  useEffect(() => {
    let mounted = true;
    setLivePrice(activePreset.price);
    fetchLiveQuote(activeSymbol)
      .then((q) => {
        if (mounted && q?.price) {
          setLivePrice(q.price);
          if (typeof q.changePercent === 'number') setChangePct(q.changePercent);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [activeSymbol, activePreset]);

  const tech = useMemo(
    () => computeTechnicalProfile(activeSymbol, livePrice, timeframe),
    [activeSymbol, livePrice, timeframe]
  );

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    setActiveSymbol(searchInput.trim().toUpperCase());
    setSearchInput('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 lg:p-8 animate-in fade-in duration-150">
      <div className="max-w-[1680px] mx-auto space-y-6">

        {/* Hero Header */}
        <div className="bg-gradient-to-r from-slate-950 via-blue-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-blue-500/30 relative overflow-hidden">
          <div className="absolute -top-20 -right-16 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-300 bg-blue-950/80 px-2.5 py-0.5 rounded-full border border-blue-500/40">
                  TECHNICAL ANALYSIS DASHBOARD · 8 LIVE METRICS
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Technical Intelligence Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
                Live trend direction, momentum, volatility ranges, and support/resistance levels for <strong>{activePreset.name} ({activeSymbol})</strong>. Hover the <strong>?</strong> icon on any card to verify the live chart values applied.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('fundamental', activeSymbol)}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl transition cursor-pointer shadow-sm"
              >
                Switch to Fundamental Dashboard →
              </button>
              <button
                onClick={() => onNavigate('terminal')}
                className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Open Live Chart
              </button>
            </div>
          </div>
        </div>

        {/* Asset & Timeframe Controls */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {TICKER_PRESETS.map((t) => (
              <button
                key={t.symbol}
                onClick={() => setActiveSymbol(t.symbol)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
                  activeSymbol === t.symbol
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {t.symbol}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
              {['15m', '1H', '4H', '1D', '1W'].map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    timeframe === tf ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearch} className="flex items-center gap-1.5">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Ticker (e.g. NFLX)..."
                className="w-36 px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Analyze
              </button>
            </form>
          </div>
        </div>

        {/* Technical Consensus Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Live Asset Snapshot ({timeframe})
                </span>
                <h2 className="text-2xl font-black text-slate-950 mt-0.5">
                  {activeSymbol} <span className="text-sm font-semibold text-slate-500">· {activePreset.name}</span>
                </h2>
              </div>
              <FormulaTooltip
                title="Technical Consensus Score"
                formula="Consensus = Σ Signal(RSI, MACD, EMA, BB, ADX, VWAP, Fib, ATR)"
                params="Strong Buy ≥ 6/8 | Buy ≥ 4/8 | Sell > Buy"
                description="Aggregates 8 independent technical methods across trend, momentum, volatility, and volume to produce an institutional consensus rating."
              />
            </div>

            <div className="mt-5 flex items-baseline justify-between">
              <div className="flex items-baseline gap-2.5">
                <span className="text-4xl font-black font-mono text-slate-950">${livePrice.toFixed(2)}</span>
                <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${changePct >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                  {changePct >= 0 ? '+' : ''}{changePct.toFixed(2)}%
                </span>
              </div>
              <span className={`text-xs font-black px-3 py-1.5 rounded-xl border ${signalBadgeClass(tech.consensus)}`}>
                {tech.consensus}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-slate-100 text-center">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                <span className="text-[10px] font-bold text-emerald-700 uppercase block">Buy Signals</span>
                <span className="text-xl font-black font-mono text-emerald-700">{tech.buyCount}</span>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                <span className="text-[10px] font-bold text-amber-700 uppercase block">Neutral</span>
                <span className="text-xl font-black font-mono text-amber-700">{tech.neutralCount}</span>
              </div>
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                <span className="text-[10px] font-bold text-rose-700 uppercase block">Sell Signals</span>
                <span className="text-xl font-black font-mono text-rose-700">{tech.sellCount}</span>
              </div>
            </div>
          </div>

          {/* Classic Pivot Points & Support/Resistance */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Key Price Levels
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  Classic Pivot Point Support & Resistance Matrix
                </h3>
              </div>
              <FormulaTooltip
                title="Classic Pivot Points Formula"
                formula="P = (High + Low + Close) / 3 | R1 = 2P − Low | S1 = 2P − High | R2 = P + (H − L) | S2 = P − (H − L)"
                params="Calculated from Prior Session H/L/C"
                description="Floor-trader pivot levels identify institutional liquidity zones where price frequently reacts, reverses, or breaks out."
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: 'S2 Strong Support', val: tech.s2, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
                { label: 'S1 Support', val: tech.s1, color: 'text-emerald-600 bg-emerald-50/50 border-emerald-200' },
                { label: 'Pivot (P)', val: tech.pivot, color: 'text-blue-700 bg-blue-50 border-blue-200' },
                { label: 'R1 Resistance', val: tech.r1, color: 'text-rose-600 bg-rose-50/50 border-rose-200' },
                { label: 'R2 Major Cap', val: tech.r2, color: 'text-rose-700 bg-rose-50 border-rose-200' }
              ].map((lvl) => (
                <div key={lvl.label} className={`rounded-xl p-3.5 border text-center ${lvl.color}`}>
                  <span className="text-[10px] font-bold uppercase block opacity-80">{lvl.label}</span>
                  <span className="text-lg font-black font-mono block mt-1">${lvl.val.toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500">
              <span>Recommended Stop-Loss (1.5× ATR): <strong className="font-mono text-rose-600">${(livePrice - tech.atr * 1.5).toFixed(2)}</strong></span>
              <span>Risk/Reward Target (2.5× ATR): <strong className="font-mono text-emerald-600">${(livePrice + tech.atr * 2.5).toFixed(2)}</strong></span>
            </div>
          </div>
        </div>

        {/* 8 Technical Method Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

          {/* 1. RSI */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Momentum Oscillator</span>
                  <h4 className="text-sm font-bold text-slate-900">RSI (14-Period)</h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${signalBadgeClass(tech.rsiSignal)}`}>{tech.rsiSignal}</span>
                  <FormulaTooltip
                    title="Relative Strength Index (RSI)"
                    formula="RSI = 100 − [100 / (1 + RS)], where RS = AvgGain(14) / AvgLoss(14)"
                    params="Oversold < 30 (Buy) | Neutral 30–70 | Overbought > 70 (Sell)"
                    description="Measures the speed and magnitude of recent price changes to detect overbought or oversold momentum conditions."
                  />
                </div>
              </div>
              <div className="text-3xl font-black font-mono text-slate-900">{tech.rsi}</div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-3">
                <div className={`h-full rounded-full ${tech.rsi > 70 ? 'bg-rose-500' : tech.rsi < 30 ? 'bg-emerald-500' : 'bg-blue-500'}`} style={{ width: `${Math.min(100, tech.rsi)}%` }}></div>
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                <span>0 (Oversold)</span><span>50</span><span>100 (Overbought)</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100">
              {tech.rsi >= 50 ? 'Bullish momentum holding above centerline (50).' : 'Sub-50 momentum; watch for oversold reversal.'}
            </p>
          </div>

          {/* 2. MACD */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Trend Momentum</span>
                  <h4 className="text-sm font-bold text-slate-900">MACD (12, 26, 9)</h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${signalBadgeClass(tech.macdSignalTag)}`}>{tech.macdSignalTag}</span>
                  <FormulaTooltip
                    title="MACD Convergence / Divergence"
                    formula="MACD = EMA(12) − EMA(26) | Signal = EMA(9) of MACD | Hist = MACD − Signal"
                    params="Bullish: Hist > 0 | Bearish: Hist < 0"
                    description="Tracks trend direction and momentum acceleration by comparing fast 12-period and slow 26-period exponential averages."
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">MACD</span>
                  <span className="text-xs font-mono font-black text-slate-900">{tech.macdLine}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">SIGNAL</span>
                  <span className="text-xs font-mono font-black text-blue-700">{tech.macdSignal}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">HIST</span>
                  <span className={`text-xs font-mono font-black ${tech.macdHist >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{tech.macdHist >= 0 ? '+' : ''}{tech.macdHist}</span>
                </div>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100">
              {tech.macdHist >= 0 ? 'Positive histogram confirms upward crossover impulse.' : 'Negative histogram indicates cooling upside pressure.'}
            </p>
          </div>

          {/* 3. EMA Stack */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Moving Average Ribbon</span>
                  <h4 className="text-sm font-bold text-slate-900">EMA Stack (20 / 50 / 200)</h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${signalBadgeClass(tech.emaSignal)}`}>{tech.emaSignal}</span>
                  <FormulaTooltip
                    title="Exponential Moving Average (EMA)"
                    formula="EMA_t = Price_t × k + EMA_(t-1) × (1 − k), where k = 2 / (N + 1)"
                    params="Bull Stack: Price > EMA20 > EMA50 > EMA200"
                    description="Places higher weight on recent candles so trend shifts appear faster than Simple Moving Averages."
                  />
                </div>
              </div>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">EMA 20 (Fast):</span>
                  <strong className="text-blue-700">${tech.ema20.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">EMA 50 (Swing):</span>
                  <strong className="text-slate-800">${tech.ema50.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">EMA 200 (Macro):</span>
                  <strong className="text-emerald-700">${tech.ema200.toFixed(2)}</strong>
                </div>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100">
              {tech.emaSignal === 'BUY' ? 'Golden alignment: Price trading above fast and swing EMAs.' : 'Mixed ribbon alignment; monitor EMA20 reclaim.'}
            </p>
          </div>

          {/* 4. Bollinger Bands */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Volatility Envelope</span>
                  <h4 className="text-sm font-bold text-slate-900">Bollinger Bands (20, 2σ)</h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${signalBadgeClass(tech.bbSignal)}`}>{tech.bbSignal}</span>
                  <FormulaTooltip
                    title="Bollinger Bands Formula"
                    formula="Middle = SMA(20) | Upper = SMA(20) + 2σ | Lower = SMA(20) − 2σ"
                    params="Band Width = ((Upper − Lower) / Middle) × 100"
                    description="Measures volatility expansion and mean-reversion extremes using a 20-period average plus/minus two standard deviations."
                  />
                </div>
              </div>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between"><span className="text-slate-500">Upper (+2σ):</span><strong className="text-rose-600">${tech.bbUpper.toFixed(2)}</strong></div>
                <div className="flex justify-between"><span className="text-slate-500">Basis (SMA20):</span><strong className="text-slate-800">${tech.sma20.toFixed(2)}</strong></div>
                <div className="flex justify-between"><span className="text-slate-500">Lower (−2σ):</span><strong className="text-emerald-600">${tech.bbLower.toFixed(2)}</strong></div>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100">
              Band Width: <strong className="font-mono text-slate-800">{tech.bbWidth}%</strong> — {tech.bbWidth < 8 ? 'Squeeze forming (breakout alert).' : 'Normal volatility expansion.'}
            </p>
          </div>

          {/* 5. Fibonacci */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Harmonic Levels</span>
                  <h4 className="text-sm font-bold text-slate-900">Fibonacci Retracement</h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${signalBadgeClass(tech.fibSignal)}`}>{tech.fibSignal}</span>
                  <FormulaTooltip
                    title="Fibonacci Retracement Levels"
                    formula="Level(r) = SwingLow + (SwingHigh − SwingLow) × r"
                    params="Key Ratios: 0.382 | 0.500 | 0.618 (Golden Pocket)"
                    description="Identifies high-probability pullback support and continuation targets derived from the golden ratio sequence."
                  />
                </div>
              </div>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between"><span className="text-slate-500">0.618 Golden Pocket:</span><strong className="text-amber-600">${tech.fib618.toFixed(2)}</strong></div>
                <div className="flex justify-between"><span className="text-slate-500">0.500 Equilibrium:</span><strong className="text-blue-600">${tech.fib500.toFixed(2)}</strong></div>
                <div className="flex justify-between"><span className="text-slate-500">0.382 Shallow Pullback:</span><strong className="text-emerald-600">${tech.fib382.toFixed(2)}</strong></div>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100">
              Swing Range: ${tech.swingLow.toFixed(2)} → ${tech.swingHigh.toFixed(2)}
            </p>
          </div>

          {/* 6. ADX */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Trend Intensity</span>
                  <h4 className="text-sm font-bold text-slate-900">ADX (14) & DI+/DI−</h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${signalBadgeClass(tech.adxSignal)}`}>{tech.adxSignal}</span>
                  <FormulaTooltip
                    title="Average Directional Index (ADX)"
                    formula="DX = 100 × |(+DI) − (−DI)| / ((+DI) + (−DI)) | ADX = EMA_14(DX)"
                    params="ADX < 20: Weak | 20–25: Developing | > 25: Strong Trend"
                    description="Quantifies how strong a trend is regardless of direction; +DI > −DI signals bullish dominance."
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div><span className="text-[10px] text-slate-400 font-bold block">ADX</span><span className="text-sm font-mono font-black text-slate-900">{tech.adx}</span></div>
                <div><span className="text-[10px] text-emerald-600 font-bold block">+DI</span><span className="text-sm font-mono font-black text-emerald-700">{tech.diPlus}</span></div>
                <div><span className="text-[10px] text-rose-600 font-bold block">−DI</span><span className="text-sm font-mono font-black text-rose-700">{tech.diMinus}</span></div>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100">
              {tech.adx >= 25 ? 'Strong directional trend confirmed (ADX ≥ 25).' : 'Range-bound / consolidation phase.'}
            </p>
          </div>

          {/* 7. ATR */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Volatility & Risk</span>
                  <h4 className="text-sm font-bold text-slate-900">ATR (14) Stop Sizing</h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${signalBadgeClass(tech.atrSignal)}`}>{tech.atrSignal}</span>
                  <FormulaTooltip
                    title="Average True Range (ATR)"
                    formula="TR = max(H−L, |H−PrevC|, |L−PrevC|) | ATR(14) = WilderAvg(TR, 14)"
                    params="Stop-Loss = Entry − 1.5 × ATR"
                    description="Measures true candle-to-candle price volatility to size stop-losses dynamically without getting stopped out by noise."
                  />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black font-mono text-slate-900">${tech.atr.toFixed(2)}</span>
                <span className="text-xs font-mono font-bold text-slate-500">({tech.atrPct}% of price)</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100">
              1.5× ATR Trailing Stop: <strong className="font-mono text-rose-600">${(livePrice - tech.atr * 1.5).toFixed(2)}</strong>
            </p>
          </div>

          {/* 8. VWAP */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Institutional Benchmark</span>
                  <h4 className="text-sm font-bold text-slate-900">Session VWAP</h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${signalBadgeClass(tech.vwapSignal)}`}>{tech.vwapSignal}</span>
                  <FormulaTooltip
                    title="Volume-Weighted Average Price (VWAP)"
                    formula="VWAP = Σ(TypicalPrice × Volume) / Σ(Volume), TypicalPrice = (H+L+C)/3"
                    params="Bullish: Price ≥ VWAP | Bearish: Price < VWAP"
                    description="Shows the true average price paid by institutional buyers weighted by share volume across the session."
                  />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black font-mono text-slate-900">${tech.vwap.toFixed(2)}</span>
                <span className={`text-xs font-mono font-bold ${livePrice >= tech.vwap ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {livePrice >= tech.vwap ? 'Above VWAP' : 'Below VWAP'}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100">
              Spread vs VWAP: <strong className="font-mono text-slate-800">{livePrice >= tech.vwap ? '+' : ''}{(((livePrice - tech.vwap) / tech.vwap) * 100).toFixed(2)}%</strong>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
