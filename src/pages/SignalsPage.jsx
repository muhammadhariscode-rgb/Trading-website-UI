import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function SignalsPage({ onNavigate, onOpenTrade }) {
  const { currentUser, openAuthModal, addToast } = useAuth();

  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'buy' | 'sell'
  const [activeTimeframe, setActiveTimeframe] = useState('all'); // 'all' | '1H' | '4H' | '1D'

  const signalsList = [
    {
      id: 'sig_1',
      symbol: 'TSLA',
      name: 'Tesla, Inc.',
      action: 'BUY',
      type: 'Fibonacci 61.8% Golden Flash',
      timeframe: '1H',
      entryPrice: 138.45,
      targetPrice: 143.20,
      stopLoss: 136.10,
      confidence: 94,
      riskReward: '1 : 2.02',
      status: 'Active · High Confluence',
      pnlProjected: '+3.43%',
      timestamp: '6 mins ago',
      details: 'TSLA bounced off the 1H Fibonacci $137.20 support with expanding volume. EMA 21 crossed upward.'
    },
    {
      id: 'sig_2',
      symbol: 'NVDA',
      name: 'NVIDIA Corp.',
      action: 'BUY',
      type: 'EMA 21/50 Golden Ribbon Cross',
      timeframe: '4H',
      entryPrice: 142.80,
      targetPrice: 149.50,
      stopLoss: 139.50,
      confidence: 91,
      riskReward: '1 : 2.03',
      status: 'Active · Trend Continuation',
      pnlProjected: '+4.69%',
      timestamp: '18 mins ago',
      details: 'Fast EMA confirmed above 50-period baseline. Buy momentum triggered with NASDAQ tech index alignment.'
    },
    {
      id: 'sig_3',
      symbol: 'BTC/USD',
      name: 'Bitcoin',
      action: 'BUY',
      type: 'RSI Bullish Divergence Flash',
      timeframe: '1D',
      entryPrice: 96420.00,
      targetPrice: 101500.00,
      stopLoss: 94200.00,
      confidence: 89,
      riskReward: '1 : 2.29',
      status: 'Active · Macro Breakout',
      pnlProjected: '+5.27%',
      timestamp: '34 mins ago',
      details: 'Higher low on daily oscillator despite consolidating spot price. Resistance breakout imminent at $98k.'
    },
    {
      id: 'sig_4',
      symbol: 'AAPL',
      name: 'Apple, Inc.',
      action: 'SELL',
      type: 'Fibonacci 100% Extension Resistance',
      timeframe: '1H',
      entryPrice: 234.10,
      targetPrice: 228.00,
      stopLoss: 236.80,
      confidence: 86,
      riskReward: '1 : 2.26',
      status: 'Active · Pullback Anticipated',
      pnlProjected: '+2.61% (Short)',
      timestamp: '1 hour ago',
      details: 'Testing psychological resistance at $235.00 with overbought 1H RSI (74.2). Short hedge recommended.'
    },
    {
      id: 'sig_5',
      symbol: 'ETH/USD',
      name: 'Ethereum',
      action: 'BUY',
      type: 'Multi-Timeframe Horizon Alignment',
      timeframe: '4H',
      entryPrice: 3540.20,
      targetPrice: 3780.00,
      stopLoss: 3410.00,
      confidence: 93,
      riskReward: '1 : 1.84',
      status: 'Active · Strong Trend',
      pnlProjected: '+6.77%',
      timestamp: '1 hour ago',
      details: 'Both 4H and Daily horizons confirmed bullish. High DeFi transaction volume supporting layer 1 momentum.'
    },
    {
      id: 'sig_6',
      symbol: 'MSFT',
      name: 'Microsoft Corp.',
      action: 'BUY',
      type: 'Bollinger Squeeze Volatility Breakout',
      timeframe: '1D',
      entryPrice: 428.90,
      targetPrice: 441.50,
      stopLoss: 422.00,
      confidence: 88,
      riskReward: '1 : 1.83',
      status: 'Active · Volatility Expansion',
      pnlProjected: '+2.94%',
      timestamp: '2 hours ago',
      details: 'Contracted bandwidth triggered sharp upper-band expansion with enterprise cloud earnings optimism.'
    }
  ];

  const filteredSignals = signalsList.filter((s) => {
    if (activeFilter !== 'all' && s.action.toLowerCase() !== activeFilter.toLowerCase()) {
      return false;
    }
    if (activeTimeframe !== 'all' && s.timeframe !== activeTimeframe) {
      return false;
    }
    return true;
  });

  const handleExecuteSignal = (sig) => {
    if (!currentUser) {
      openAuthModal('login', `Please sign in to execute ${sig.symbol} signal (${sig.action}).`);
      return;
    }
    if (onOpenTrade) {
      onOpenTrade();
    } else {
      addToast(`Order routed for ${sig.symbol} ${sig.action} @ $${sig.entryPrice} with target $${sig.targetPrice}`, 'success');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 lg:p-8 animate-in fade-in duration-150">
      <div className="max-w-[1680px] mx-auto space-y-6">
        
        {/* Top Header & Algo Statistics */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600">
                LIVE QUANT ENGINE · MODEL V4.2
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Algorithmic Signal Intelligence Scanner
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
              Real-time quantitative signal feed generated by Fibonacci retracements, EMA momentum confluence, and multi-timeframe horizon agreement.
            </p>
          </div>

          {/* Performance Badges */}
          <div className="flex flex-wrap items-center gap-4 text-center">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 min-w-[110px]">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Model Win Rate</span>
              <span className="text-xl font-black font-mono text-emerald-600 mt-0.5 block">84.6%</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 min-w-[110px]">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Profit Factor</span>
              <span className="text-xl font-black font-mono text-blue-600 mt-0.5 block">2.91</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 min-w-[110px]">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Active Signals</span>
              <span className="text-xl font-black font-mono text-slate-900 mt-0.5 block">6</span>
            </div>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-wrap items-center justify-between gap-4">
          
          {/* Action Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase mr-1">Direction:</span>
            {[
              { id: 'all', label: 'All Signals' },
              { id: 'buy', label: '▲ Buy / Long Only' },
              { id: 'sell', label: '▼ Sell / Short Only' }
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={() => setActiveFilter(btn.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  activeFilter === btn.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Timeframe Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase mr-1">Timeframe:</span>
            {['all', '1H', '4H', '1D'].map((tf) => (
              <button
                key={tf}
                onClick={() => setActiveTimeframe(tf)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                  activeTimeframe === tf
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {tf === 'all' ? 'All' : tf}
              </button>
            ))}
          </div>

        </div>

        {/* Signals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSignals.map((sig) => {
            const isBuy = sig.action === 'BUY';
            return (
              <div
                key={sig.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-blue-400 transition duration-200 p-5 flex flex-col justify-between"
              >
                <div>
                  
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-base text-slate-900 tracking-tight">
                          {sig.symbol}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">{sig.name}</span>
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded">
                          {sig.timeframe}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 block mt-0.5 font-medium">
                        {sig.type}
                      </span>
                    </div>

                    <div
                      className={`px-3 py-1 rounded-lg font-black text-xs uppercase tracking-wider flex items-center gap-1 ${
                        isBuy
                          ? 'bg-emerald-500/15 text-emerald-700 border border-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 border border-rose-300'
                      }`}
                    >
                      <span>{isBuy ? '▲' : '▼'}</span>
                      <span>{sig.action}</span>
                    </div>
                  </div>

                  {/* Quantitative Target Metrics */}
                  <div className="grid grid-cols-3 gap-2 my-4 bg-slate-50 p-3 rounded-xl border border-slate-200/80 text-center">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Entry</span>
                      <span className="text-xs font-mono font-bold text-slate-800 block mt-0.5">
                        ${sig.entryPrice.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Target</span>
                      <span className="text-xs font-mono font-bold text-emerald-600 block mt-0.5">
                        ${sig.targetPrice.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Stop Loss</span>
                      <span className="text-xs font-mono font-bold text-rose-600 block mt-0.5">
                        ${sig.stopLoss.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Description / Algorithm Reasoning */}
                  <p className="text-xs text-slate-600 leading-relaxed bg-blue-50/40 p-2.5 rounded-lg border border-blue-100 mb-4">
                    {sig.details}
                  </p>

                  {/* Meta stats */}
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-4">
                    <span>
                      Confidence: <strong className="text-slate-800">{sig.confidence}%</strong>
                    </span>
                    <span>
                      Risk / Reward: <strong className="font-mono text-slate-800">{sig.riskReward}</strong>
                    </span>
                    <span className="text-emerald-600 font-bold">{sig.pnlProjected}</span>
                  </div>

                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    onClick={() => handleExecuteSignal(sig)}
                    className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Execute {sig.action} Order</span>
                    <span className="text-blue-200">→</span>
                  </button>

                  <button
                    onClick={() => onNavigate('terminal')}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
                    title="Open in Chart Terminal"
                  >
                    Chart
                  </button>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
