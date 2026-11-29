import React from 'react';
import { useSignals } from '../context/SignalsContext';
import { useAuth } from '../context/AuthContext';

export default function BookmarksPage({ onNavigate, onOpenTrade }) {
  const {
    bookmarks,
    signals,
    toggleBookmark,
    dispatchAdminSignal,
    revokeAdminSignal,
    setIsAdminModalOpen,
    setSelectedAssetForAdmin
  } = useSignals();
  const { currentUser, openAuthModal, addToast } = useAuth();

  const assetDetails = {
    TSLA: { name: 'Tesla, Inc.', price: 138.45, change: '+2.40%', isUp: true, category: 'Clean Energy & Auto' },
    NVDA: { name: 'NVIDIA Corp.', price: 142.80, change: '+5.12%', isUp: true, category: 'Semiconductors' },
    AAPL: { name: 'Apple Inc.', price: 234.10, change: '+1.15%', isUp: true, category: 'Mega-Cap Tech' },
    'BTC/USD': { name: 'Bitcoin', price: 96420.00, change: '+3.85%', isUp: true, category: 'Crypto Asset' },
    'ETH/USD': { name: 'Ethereum', price: 3540.20, change: '+2.90%', isUp: true, category: 'Crypto Asset' },
    MSFT: { name: 'Microsoft Corp.', price: 428.90, change: '-0.35%', isUp: false, category: 'Mega-Cap Tech' }
  };

  const handleExecuteTrade = (symbol, action) => {
    if (!currentUser) {
      openAuthModal('login', `Please sign in to execute ${action} order for ${symbol}.`);
      return;
    }
    if (onOpenTrade) {
      onOpenTrade();
    } else {
      addToast(`Trading order routed: ${action} ${symbol}`, 'success');
    }
  };

  const handleOpenAdminForAsset = (symbol) => {
    setSelectedAssetForAdmin(symbol);
    setIsAdminModalOpen(true);
  };

  const handleQuickIssueSignal = (symbol, direction) => {
    const asset = assetDetails[symbol] || { price: 140 };
    if (direction === 'BUY') {
      dispatchAdminSignal(symbol, {
        action: 'BUY',
        targetPrice: (asset.price * 1.045).toFixed(2),
        stopLoss: (asset.price * 0.97).toFixed(2),
        type: 'Fibonacci 61.8% Golden Buy Flash',
        confidence: 94,
        reason: `Platform admin broadcasted BUY signal: Golden ratio support level holding with high volume.`
      });
    } else {
      dispatchAdminSignal(symbol, {
        action: 'SELL',
        targetPrice: (asset.price * 0.94).toFixed(2),
        stopLoss: (asset.price * 1.03).toFixed(2),
        type: 'RSI Resistance Rejection Sell Flash',
        confidence: 89,
        reason: `Platform admin broadcasted SELL signal: Resistance level rejection detected. Take profit or short.`
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 lg:p-8 animate-in fade-in duration-150">
      <div className="max-w-[1680px] mx-auto space-y-6">
        
        {/* Top Header */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-700">
                LIVE SIGNAL RADAR · BOOKMARKED SHARES
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              My Bookmarked Shares ({bookmarks.length})
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Jab tak hamara platform ya admin signal nahi deta, share <strong>neutral</strong> rahega (na red hoga na green). Jaise hi platform <strong className="text-emerald-600 font-bold">BUY</strong> bolega to <strong className="text-emerald-600 font-bold">Green Signal</strong> show hoga, aur agar <strong className="text-rose-600 font-bold">SELL</strong> bolega to <strong className="text-rose-600 font-bold">Red Signal</strong> show hoga.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsAdminModalOpen(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-black hover:to-slate-900 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
              </svg>
              <span>⚡ Admin Signal Dispatcher</span>
            </button>

            <button
              onClick={() => onNavigate('markets')}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
            >
              + Bookmark More Shares
            </button>
          </div>
        </div>

        {/* Empty State */}
        {bookmarks.length === 0 && (
          <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center max-w-lg mx-auto space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-500 mx-auto flex items-center justify-center text-2xl font-bold">
              ★
            </div>
            <h3 className="text-lg font-bold text-slate-900">Aapki Watchlist Khali Hai</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tesla ya kisi bhi share ko bookmark karein. Platform live monitor karega aur signal aane par Green ya Red signal alert dega.
            </p>
            <button
              onClick={() => toggleBookmark('TSLA')}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
            >
              ★ Bookmark Tesla (TSLA) Now
            </button>
          </div>
        )}

        {/* Bookmarked Shares Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookmarks.map((symbol) => {
            const asset = assetDetails[symbol] || {
              name: symbol,
              price: 150.00,
              change: '+0.00%',
              isUp: true,
              category: 'Equities'
            };

            const sig = signals[symbol]; // null if no signal has been given yet!
            const hasSignal = !!sig && !!sig.action;
            const isBuy = hasSignal && sig.action === 'BUY';

            return (
              <div
                key={symbol}
                className={`rounded-3xl border-2 transition-all duration-300 shadow-sm hover:shadow-lg p-6 flex flex-col justify-between relative overflow-hidden ${
                  !hasSignal
                    ? 'border-slate-200 bg-white' // Neutral: neither green nor red!
                    : isBuy
                    ? 'border-emerald-400 bg-gradient-to-b from-white via-emerald-50/40 to-emerald-50/15 shadow-emerald-500/10'
                    : 'border-rose-400 bg-gradient-to-b from-white via-rose-50/40 to-rose-50/15 shadow-rose-500/10'
                }`}
              >
                {/* Top Colored Indicator Strip */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1.5 ${
                    !hasSignal
                      ? 'bg-slate-300'
                      : isBuy
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                      : 'bg-gradient-to-r from-rose-500 to-red-600'
                  }`}
                />

                <div>
                  
                  {/* Asset Header & Star */}
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-black text-slate-950 tracking-tight">
                          {symbol}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">{asset.name}</span>
                      </div>
                      <span className="text-[11px] text-slate-400 block mt-0.5">
                        {asset.category}
                      </span>
                    </div>

                    <button
                      onClick={() => toggleBookmark(symbol)}
                      className="text-amber-500 hover:text-slate-400 p-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                      title="Remove from Bookmarks"
                    >
                      <svg className="w-5 h-5 fill-amber-400 text-amber-500" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                      </svg>
                    </button>
                  </div>

                  {/* Realtime Price */}
                  <div className="flex items-baseline justify-between my-3.5">
                    <div>
                      <span className="text-xs text-slate-400 block font-medium">LIVE PRICE</span>
                      <span className="text-2xl font-black font-mono text-slate-900 tracking-tight">
                        ${asset.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                        asset.isUp ? 'text-emerald-700 bg-emerald-50 border border-emerald-200' : 'text-rose-700 bg-rose-50 border border-rose-200'
                      }`}
                    >
                      {asset.change}
                    </span>
                  </div>

                  {/* ========================================================
                      STATE 1: NO SIGNAL YET (NEUTRAL - Neither Green Nor Red)
                     ======================================================== */}
                  {!hasSignal && (
                    <div className="rounded-2xl p-4 border border-slate-200 bg-slate-50/90 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-slate-400 animate-pulse"></span>
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                            ⚪ WAITING FOR SIGNAL (NO SIGNAL YET)
                          </span>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-200 text-slate-600 font-semibold">
                          Monitoring
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        Platform is actively monitoring <strong className="text-slate-900">{symbol}</strong>. Jab tak admin ya algorithmic engine signal issue nahi karega, yeh neutral rahega.
                      </p>

                      {/* Admin Instant Dispatcher Buttons */}
                      <div className="pt-2 border-t border-slate-200">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1.5">
                          ⚡ Issue Signal Now (Admin Control):
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleQuickIssueSignal(symbol, 'BUY')}
                            className="py-2 px-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold rounded-xl transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <span>▲ Dispatch BUY</span>
                            <span className="text-[10px] opacity-80">(Green)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickIssueSignal(symbol, 'SELL')}
                            className="py-2 px-2.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-xs font-bold rounded-xl transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <span>▼ Dispatch SELL</span>
                            <span className="text-[10px] opacity-80">(Red)</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ========================================================
                      STATE 2: GREEN SIGNAL (BUY) OR RED SIGNAL (SELL)
                     ======================================================== */}
                  {hasSignal && (
                    <div
                      className={`rounded-2xl p-4 border transition-all ${
                        isBuy
                          ? 'bg-emerald-500/10 border-emerald-400/80 shadow-xs'
                          : 'bg-rose-500/10 border-rose-400/80 shadow-xs'
                      }`}
                    >
                      {/* Signal Badge Header */}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-3 h-3 rounded-full animate-ping ${
                              isBuy ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                          <span
                            className={`text-xs font-black uppercase tracking-wider ${
                              isBuy ? 'text-emerald-800' : 'text-rose-800'
                            }`}
                          >
                            {isBuy ? '▲ GREEN SIGNAL: BUY' : '▼ RED SIGNAL: SELL'}
                          </span>
                        </div>

                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                            isBuy ? 'bg-emerald-200 text-emerald-900' : 'bg-rose-200 text-rose-900'
                          }`}
                        >
                          Confidence: {sig.confidence}%
                        </span>
                      </div>

                      {/* Strategy title */}
                      <div className="font-bold text-xs text-slate-900 mb-2">
                        {sig.type}
                      </div>

                      {/* Targets Grid */}
                      <div className="grid grid-cols-2 gap-2 my-2 bg-white/90 p-2.5 rounded-xl border border-slate-200/70 text-center">
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase block">
                            {isBuy ? 'Take Profit Target' : 'Exit / Short Target'}
                          </span>
                          <span
                            className={`text-sm font-mono font-black ${
                              isBuy ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            ${sig.targetPrice}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase block">
                            Stop Protection
                          </span>
                          <span className="text-sm font-mono font-bold text-slate-700">
                            ${sig.stopLoss}
                          </span>
                        </div>
                      </div>

                      {/* Platform reason */}
                      <p className="text-[11px] text-slate-600 leading-relaxed mt-2 italic">
                        "{sig.reason}"
                      </p>

                      <div className="text-[10px] text-slate-400 mt-2 flex items-center justify-between border-t border-slate-200/50 pt-1.5">
                        <span>Dispatched by: {sig.adminDispatchedBy || 'Admin Desk'}</span>
                        <span className="font-mono">{sig.updatedAt}</span>
                      </div>

                      {/* Admin Quick Switch / Reset Bar */}
                      <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleQuickIssueSignal(symbol, isBuy ? 'SELL' : 'BUY')}
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition ${
                            isBuy
                              ? 'bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-100'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                          }`}
                        >
                          {isBuy ? '🔴 Change to SELL (Red)' : '🟢 Change to BUY (Green)'}
                        </button>

                        <button
                          type="button"
                          onClick={() => revokeAdminSignal(symbol)}
                          className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 underline transition cursor-pointer"
                        >
                          ⚪ Reset to Waiting
                        </button>
                      </div>

                    </div>
                  )}

                </div>

                {/* Bottom Order Execution Actions */}
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2">
                  {hasSignal ? (
                    <button
                      onClick={() => handleExecuteTrade(symbol, sig.action)}
                      className={`flex-1 py-2.5 font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        isBuy
                          ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white'
                          : 'bg-rose-600 hover:bg-rose-700 active:scale-98 text-white'
                      }`}
                    >
                      <span>Execute {sig.action} {symbol}</span>
                      <span>→</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleOpenAdminForAsset(symbol)}
                      className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>⚡ Issue Signal in Admin Modal</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleOpenAdminForAsset(symbol)}
                    className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition cursor-pointer"
                    title="Edit Signal Parameters in Admin Modal"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="3"></circle>
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                    </svg>
                  </button>

                  <button
                    onClick={() => onNavigate('terminal')}
                    className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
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
