import React, { useState, useEffect } from 'react';

export default function StrategyBuilderModal({
  isOpen,
  onClose,
  cardConfig,
  symbol,
  livePrice,
  onApplyCard,
  onSaveStrategy
}) {
  const [strategyName, setStrategyName] = useState('');
  const [direction, setDirection] = useState('BUY');
  const [entryPrice, setEntryPrice] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [customParam, setCustomParam] = useState('');
  const [customFormulaNote, setCustomFormulaNote] = useState('');

  useEffect(() => {
    if (!isOpen || !cardConfig) return;
    const base = Number(livePrice) || 150;
    setStrategyName(`${symbol} · ${cardConfig.title} Plan`);
    setDirection(cardConfig.direction || 'BUY');
    setEntryPrice((cardConfig.entryPrice ?? base).toFixed(2));
    setTargetPrice((cardConfig.targetPrice ?? base * 1.05).toFixed(2));
    setStopLoss((cardConfig.stopLoss ?? base * 0.96).toFixed(2));
    setCustomParam(cardConfig.customParam || cardConfig.defaultParam || '');
    setCustomFormulaNote(cardConfig.customFormulaNote || '');
  }, [isOpen, cardConfig, symbol, livePrice]);

  if (!isOpen || !cardConfig) return null;

  const entryNum = parseFloat(entryPrice) || livePrice;
  const targetNum = parseFloat(targetPrice) || livePrice * 1.05;
  const stopNum = parseFloat(stopLoss) || livePrice * 0.96;

  const handleApplyOnly = (e) => {
    e.preventDefault();
    onApplyCard(cardConfig.id, {
      entryPrice: entryNum,
      targetPrice: targetNum,
      stopLoss: stopNum,
      direction,
      customParam: customParam.trim(),
      customFormulaNote: customFormulaNote.trim()
    });
    onClose();
  };

  const handleSaveAndTrack = (e) => {
    e.preventDefault();
    const payload = {
      entryPrice: entryNum,
      targetPrice: targetNum,
      stopLoss: stopNum,
      direction,
      customParam: customParam.trim(),
      customFormulaNote: customFormulaNote.trim()
    };
    onApplyCard(cardConfig.id, payload);
    onSaveStrategy({
      id: `strat_${Date.now()}`,
      name: strategyName.trim() || `${symbol} ${cardConfig.title}`,
      symbol,
      cardId: cardConfig.id,
      cardTitle: cardConfig.title,
      direction,
      entryPrice: entryNum,
      targetPrice: targetNum,
      stopLoss: stopNum,
      customParam: customParam.trim(),
      customFormulaNote: customFormulaNote.trim(),
      createdAt: new Date().toLocaleString(),
      status: 'ACTIVE',
      lastCheckedPrice: livePrice,
      resolvedPrice: null,
      resolvedAt: null
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-blue-300 block">
              Customize Card &amp; Save Strategy
            </span>
            <h3 className="text-base font-black tracking-tight">
              {cardConfig.title} · {symbol} (${Number(livePrice).toFixed(2)})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSaveAndTrack} className="p-6 space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Strategy Name</label>
            <input
              type="text"
              value={strategyName}
              onChange={(e) => setStrategyName(e.target.value)}
              placeholder="e.g. TSLA Breakout Target"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold text-slate-900"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Trade Direction</label>
              <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setDirection('BUY')}
                  className={`py-1.5 rounded-lg font-black cursor-pointer transition ${
                    direction === 'BUY' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  BUY (Long)
                </button>
                <button
                  type="button"
                  onClick={() => setDirection('SELL')}
                  className={`py-1.5 rounded-lg font-black cursor-pointer transition ${
                    direction === 'SELL' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  SELL (Short)
                </button>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Custom Period / Threshold</label>
              <input
                type="text"
                value={customParam}
                onChange={(e) => setCustomParam(e.target.value)}
                placeholder="e.g. EMA 50, RSI < 35"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono font-bold text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Entry Price ($)</label>
              <input
                type="number"
                step="0.01"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white font-mono font-bold text-slate-900"
                required
              />
            </div>
            <div>
              <label className="font-bold text-emerald-700 block mb-1">Target Price ($)</label>
              <input
                type="number"
                step="0.01"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50/50 focus:bg-white font-mono font-bold text-emerald-800"
                required
              />
            </div>
            <div>
              <label className="font-bold text-rose-700 block mb-1">Stop-Loss ($)</label>
              <input
                type="number"
                step="0.01"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-rose-300 bg-rose-50/50 focus:bg-white font-mono font-bold text-rose-800"
                required
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Your Custom Formula / Rule Note (Optional)
            </label>
            <textarea
              rows={2}
              value={customFormulaNote}
              onChange={(e) => setCustomFormulaNote(e.target.value)}
              placeholder="Write your own condition or value rule (e.g. Buy when price crosses $140 with volume > 500k)..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none text-slate-800"
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-[11px] text-blue-900">
            <strong>Auto Target Verification:</strong> Saving this strategy lets our system automatically monitor live prices and mark it{' '}
            <strong className="text-emerald-700">SUCCESSFUL</strong> when Target (${targetNum.toFixed(2)}) is achieved or{' '}
            <strong className="text-rose-700">FAILED</strong> if Stop-Loss (${stopNum.toFixed(2)}) is hit.
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleApplyOnly}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl cursor-pointer transition"
            >
              Update Card Only
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl shadow-sm cursor-pointer transition"
            >
              💾 Save Strategy &amp; Track Target
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
