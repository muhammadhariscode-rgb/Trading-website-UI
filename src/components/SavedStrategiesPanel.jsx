import React from 'react';

export default function SavedStrategiesPanel({
  strategies,
  isChecking,
  onCheckNow,
  onDelete,
  onOpenNew,
  onSelectSymbol
}) {
  const successCount = strategies.filter((s) => s.status === 'SUCCESSFUL').length;
  const failCount = strategies.filter((s) => s.status === 'FAILED').length;
  const activeCount = strategies.filter((s) => s.status === 'ACTIVE').length;
  const completed = successCount + failCount;
  const winRate = completed > 0 ? Math.round((successCount / completed) * 100) : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
            <h3 className="text-base font-black text-slate-900 tracking-tight">
              My Saved Strategies &amp; Auto Target Tracker
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            System automatically monitors live market prices and marks each saved strategy as <strong>SUCCESSFUL</strong> or <strong>FAILED</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onCheckNow}
            disabled={isChecking || strategies.length === 0}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-xs"
          >
            {isChecking ? 'Checking Live Prices...' : '↻ Check Targets Live'}
          </button>
          <button
            onClick={onOpenNew}
            className="px-3.5 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition cursor-pointer"
          >
            + New Custom Strategy
          </button>
        </div>
      </div>

      {/* Summary KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-white border-b border-slate-100 text-center">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-2.5">
          <span className="text-[10px] font-bold uppercase text-blue-700 block">Tracking (Active)</span>
          <span className="text-xl font-black font-mono text-blue-800">{activeCount}</span>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
          <span className="text-[10px] font-bold uppercase text-emerald-700 block">Successful ✓</span>
          <span className="text-xl font-black font-mono text-emerald-700">{successCount}</span>
        </div>
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-2.5">
          <span className="text-[10px] font-bold uppercase text-rose-700 block">Failed ✗</span>
          <span className="text-xl font-black font-mono text-rose-700">{failCount}</span>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
          <span className="text-[10px] font-bold uppercase text-slate-500 block">Win Rate</span>
          <span className="text-xl font-black font-mono text-slate-900">
            {winRate !== null ? `${winRate}%` : '—'}
          </span>
        </div>
      </div>

      {/* Saved Strategies List */}
      <div className="p-4">
        {strategies.length === 0 ? (
          <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-300 space-y-2">
            <p className="text-xs font-bold text-slate-700">
              No saved strategies yet.
            </p>
            <p className="text-[11px] text-slate-500 max-w-md mx-auto">
              Click <strong>⚙ Customize</strong> on any card above (or <strong>+ New Custom Strategy</strong>) to enter your own values/targets. Our system will track live prices and notify you if your target succeeds or fails.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {strategies.map((s) => {
              const current = Number(s.resolvedPrice ?? s.lastCheckedPrice ?? s.entryPrice);
              const isSuccess = s.status === 'SUCCESSFUL';
              const isFail = s.status === 'FAILED';
              const cardBorder = isSuccess
                ? 'border-emerald-300 bg-emerald-50/30'
                : isFail
                ? 'border-rose-300 bg-rose-50/30'
                : 'border-slate-200 bg-white';

              // Progress calculation toward target
              const totalDist = Math.abs(s.targetPrice - s.entryPrice) || 1;
              const moved = s.direction === 'BUY' ? current - s.entryPrice : s.entryPrice - current;
              const pct = isSuccess ? 100 : isFail ? 0 : Math.max(0, Math.min(100, Math.round((moved / totalDist) * 100)));

              return (
                <div key={s.id} className={`rounded-2xl border p-4 shadow-2xs flex flex-col justify-between transition ${cardBorder}`}>
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onSelectSymbol(s.symbol)}
                            className="text-xs font-mono font-black px-2 py-0.5 rounded bg-slate-900 text-white hover:bg-blue-700 cursor-pointer"
                          >
                            {s.symbol}
                          </button>
                          <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${s.direction === 'BUY' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                            {s.direction}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mt-1.5">{s.name}</h4>
                      </div>

                      <span
                        className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border shrink-0 ${
                          isSuccess
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : isFail
                            ? 'bg-rose-600 text-white border-rose-700'
                            : 'bg-blue-100 text-blue-800 border-blue-300'
                        }`}
                      >
                        {isSuccess ? '✓ SUCCESSFUL' : isFail ? '✗ FAILED' : '● TRACKING'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-white/90 border border-slate-200/80 rounded-xl p-2.5 text-center my-2.5">
                      <div>
                        <span className="text-[9px] font-bold uppercase text-slate-400 block">Entry</span>
                        <span className="text-xs font-mono font-bold text-slate-800">${Number(s.entryPrice).toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold uppercase text-emerald-600 block">Target</span>
                        <span className="text-xs font-mono font-black text-emerald-700">${Number(s.targetPrice).toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold uppercase text-rose-600 block">Stop-Loss</span>
                        <span className="text-xs font-mono font-black text-rose-700">${Number(s.stopLoss).toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-slate-500">Live / Checked: <strong className="text-slate-900">${current.toFixed(2)}</strong></span>
                        <span className="font-bold text-slate-700">{pct}% to Target</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isSuccess ? 'bg-emerald-500' : isFail ? 'bg-rose-500' : 'bg-blue-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                    </div>

                    {(s.customParam || s.customFormulaNote) && (
                      <div className="mt-2.5 bg-slate-100/90 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-700">
                        {s.customParam && <span className="font-mono font-bold text-blue-700 mr-1.5">[{s.customParam}]</span>}
                        <span>{s.customFormulaNote}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-[10px] text-slate-400">
                    <span>
                      {isSuccess
                        ? `Target hit @ $${Number(s.resolvedPrice).toFixed(2)}`
                        : isFail
                        ? `Stop-loss hit @ $${Number(s.resolvedPrice).toFixed(2)}`
                        : `Saved ${s.createdAt}`}
                    </span>
                    <button
                      onClick={() => onDelete(s.id)}
                      className="text-rose-500 hover:text-rose-700 font-bold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
