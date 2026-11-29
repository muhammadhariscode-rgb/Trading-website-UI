import React, { useState } from 'react';
import { useSignals } from '../context/SignalsContext';

export default function SignalAdminModal() {
  const {
    isAdminModalOpen,
    setIsAdminModalOpen,
    selectedAssetForAdmin,
    signals,
    dispatchAdminSignal,
    revokeAdminSignal
  } = useSignals();

  const [symbol, setSymbol] = useState(selectedAssetForAdmin || 'TSLA');
  const [action, setAction] = useState('BUY');
  const [targetPrice, setTargetPrice] = useState('143.20');
  const [stopLoss, setStopLoss] = useState('136.10');
  const [signalType, setSignalType] = useState('Fibonacci 61.8% Golden Buy Flash');
  const [confidence, setConfidence] = useState('94');
  const [reason, setReason] = useState('Strong buying volume bounce from key Fibonacci level.');

  if (!isAdminModalOpen) return null;

  const currentSignal = signals[symbol];

  const handleAssetChange = (newSymbol) => {
    setSymbol(newSymbol);
    const existing = signals[newSymbol];
    if (existing) {
      setAction(existing.action);
      setTargetPrice(existing.targetPrice.toString());
      setStopLoss(existing.stopLoss.toString());
      setSignalType(existing.type);
      setConfidence(existing.confidence.toString());
      setReason(existing.reason);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatchAdminSignal(symbol, {
      action,
      targetPrice: parseFloat(targetPrice) || 140.00,
      stopLoss: parseFloat(stopLoss) || 135.00,
      type: signalType,
      confidence: parseInt(confidence) || 90,
      reason
    });
    setIsAdminModalOpen(false);
  };

  const handleQuickPreset = (direction) => {
    setAction(direction);
    if (symbol === 'TSLA') {
      if (direction === 'BUY') {
        setTargetPrice('144.50');
        setStopLoss('135.20');
        setSignalType('Fibonacci 61.8% Golden Buy Flash');
        setReason('Admin confirmed strong bounce from 1H support. Bullish target active.');
      } else {
        setTargetPrice('128.00');
        setStopLoss('141.50');
        setSignalType('RSI Resistance Rejection Sell Flash');
        setReason('Admin detected heavy institutional resistance at $141.00. Sell/Take-profit active.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={() => setIsAdminModalOpen(false)} />

      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 max-h-[90vh] flex flex-col">
        
        {/* Top Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 text-white p-6 relative">
          <button
            onClick={() => setIsAdminModalOpen(false)}
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>

          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-black text-sm">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
              </svg>
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight">ADMIN SIGNAL DISPATCHER</span>
              <span className="text-[10px] font-mono text-emerald-400 ml-2 px-1.5 py-0.5 bg-emerald-950/80 border border-emerald-800 rounded uppercase">
                LIVE BROADCAST
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-300">
            Dispatch official Buy or Sell signals to traders and update bookmarked shares instantly.
          </p>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          
          {/* Asset Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Select Stock / Asset
            </label>
            <div className="grid grid-cols-4 gap-2">
              {['TSLA', 'NVDA', 'AAPL', 'BTC/USD'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleAssetChange(s)}
                  className={`py-2 text-xs font-bold rounded-xl border transition ${
                    symbol === s
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            {currentSignal ? (
              <span className="text-[11px] text-slate-500 mt-1.5 block">
                Current Active Signal: <strong className={currentSignal.action === 'BUY' ? 'text-emerald-600' : 'text-rose-600'}>{currentSignal.action}</strong> ({currentSignal.type})
              </span>
            ) : (
              <span className="text-[11px] text-slate-500 mt-1.5 block">
                Current Active Signal: <strong className="text-slate-600">⚪ None (Waiting for Platform Signal)</strong>
              </span>
            )}
          </div>

          {/* Quick Buy/Sell Presets for Testing */}
          <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              ⚡ 1-Click Quick Admin Presets ({symbol})
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickPreset('BUY')}
                className="py-2 px-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Dispatch BUY (Green)</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickPreset('SELL')}
                className="py-2 px-3 bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                <span>Dispatch SELL (Red)</span>
              </button>
            </div>
            {currentSignal && (
              <button
                type="button"
                onClick={() => { revokeAdminSignal(symbol); setIsAdminModalOpen(false); }}
                className="w-full py-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition"
              >
                ⚪ Revoke Signal (Reset to Neutral / Waiting)
              </button>
            )}
          </div>

          {/* Signal Direction Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Signal Direction
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAction('BUY')}
                className={`py-2.5 rounded-xl font-bold text-xs transition border flex items-center justify-center gap-2 ${
                  action === 'BUY'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span className="text-base">▲</span>
                <span>BUY / LONG (Green Signal)</span>
              </button>
              <button
                type="button"
                onClick={() => setAction('SELL')}
                className={`py-2.5 rounded-xl font-bold text-xs transition border flex items-center justify-center gap-2 ${
                  action === 'SELL'
                    ? 'bg-rose-600 text-white border-rose-600 shadow-md'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span className="text-base">▼</span>
                <span>SELL / SHORT (Red Signal)</span>
              </button>
            </div>
          </div>

          {/* Target & Stop Loss */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Price ($)
              </label>
              <input
                type="number"
                step="any"
                required
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono font-bold bg-slate-50 focus:bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Stop Loss ($)
              </label>
              <input
                type="number"
                step="any"
                required
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono font-bold bg-slate-50 focus:bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
              />
            </div>
          </div>

          {/* Signal Name / Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Signal Name / Strategy Title
            </label>
            <input
              type="text"
              required
              value={signalType}
              onChange={(e) => setSignalType(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
            />
          </div>

          {/* Reason / Admin Guidance */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Quant Rationale / Admin Guidance
            </label>
            <textarea
              rows="2"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className={`w-full py-3 px-4 font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer ${
              action === 'BUY'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-rose-600 hover:bg-rose-700 text-white'
            }`}
          >
            <span>Broadcast {action} Signal to All Users & Bookmarks</span>
            <span>→</span>
          </button>

        </form>

      </div>
    </div>
  );
}
