import React, { useState, useEffect, useCallback } from 'react';
import { useSignals } from '../context/SignalsContext';
import { useAuth } from '../context/AuthContext';
import { fetchLiveQuote, DEFAULT_MARKET_ASSETS } from '../services/marketApi';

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

  const [liveQuotes, setLiveQuotes] = useState({});
  const [isRefreshingQuotes, setIsRefreshingQuotes] = useState(false);
  const [quickAddSymbol, setQuickAddSymbol] = useState('');

  // Fetch live quotes for all bookmarked stocks from Finnhub API
  const refreshBookmarkedQuotes = useCallback(async () => {
    if (bookmarks.length === 0) return;
    setIsRefreshingQuotes(true);
    const updated = {};
    for (const sym of bookmarks) {
      try {
        const q = await fetchLiveQuote(sym);
        updated[sym] = q;
      } catch {
        // fallback
      }
    }
    setLiveQuotes((prev) => ({ ...prev, ...updated }));
    setIsRefreshingQuotes(false);
  }, [bookmarks]);

  useEffect(() => {
    let isMounted = true;
    async function loadInitial() {
      if (bookmarks.length === 0) return;
      setIsRefreshingQuotes(true);
      const updated = {};
      for (const sym of bookmarks) {
        try {
          const q = await fetchLiveQuote(sym);
          if (isMounted) updated[sym] = q;
        } catch {
          // fallback
        }
      }
      if (isMounted) {
        setLiveQuotes((prev) => ({ ...prev, ...updated }));
        setIsRefreshingQuotes(false);
      }
    }
    loadInitial();

    const interval = setInterval(() => {
      refreshBookmarkedQuotes();
    }, 30000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [bookmarks, refreshBookmarkedQuotes]);

  const handleExecuteTrade = (symbol, action) => {
    if (!currentUser) {
      openAuthModal('login', `Please sign in to execute ${action} order for ${symbol}.`);
      return;
    }
    const currentPrice = liveQuotes[symbol]?.price || 150;
    if (onOpenTrade) {
      onOpenTrade(symbol, currentPrice);
    } else {
      addToast(`Trading order routed: ${action} ${symbol} @ $${currentPrice.toFixed(2)}`, 'success');
    }
  };

  const handleOpenAdminForAsset = (symbol) => {
    setSelectedAssetForAdmin(symbol);
    setIsAdminModalOpen(true);
  };

  const handleQuickIssueSignal = (symbol, direction) => {
    const live = liveQuotes[symbol];
    const currentPrice = live?.price || 140;

    if (direction === 'BUY') {
      dispatchAdminSignal(symbol, {
        action: 'BUY',
        targetPrice: (currentPrice * 1.045).toFixed(2),
        stopLoss: (currentPrice * 0.97).toFixed(2),
        type: 'Fibonacci 61.8% Golden Buy Flash',
        confidence: 94,
        reason: `Sharks TrueFind platform broadcasted BUY signal: Golden ratio support level holding with high Finnhub API volume.`
      });
    } else {
      dispatchAdminSignal(symbol, {
        action: 'SELL',
        targetPrice: (currentPrice * 0.94).toFixed(2),
        stopLoss: (currentPrice * 1.03).toFixed(2),
        type: 'RSI Resistance Rejection Sell Flash',
        confidence: 89,
        reason: `Sharks TrueFind platform broadcasted SELL signal: Resistance level rejection detected. Take profit or short.`
      });
    }
  };

  const handleAddCustomBookmark = (e) => {
    e.preventDefault();
    const sym = quickAddSymbol.trim().toUpperCase();
    if (!sym) return;
    if (bookmarks.includes(sym)) {
      addToast(`${sym} is already bookmarked!`, 'info');
      setQuickAddSymbol('');
      return;
    }
    toggleBookmark(sym);
    setQuickAddSymbol('');
    addToast(`Added ${sym} to your live signal watchlist!`, 'success');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 lg:p-8 animate-in fade-in duration-150">
      <div className="max-w-[1680px] mx-auto space-y-6">
        
        {/* Top Header */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700">
                LIVE SIGNAL RADAR · FINNHUB API INTEGRATED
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
              onClick={refreshBookmarkedQuotes}
              disabled={isRefreshingQuotes}
              className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              title="Refresh quotes from Finnhub API"
            >
              <span className={`inline-block ${isRefreshingQuotes ? 'animate-spin' : ''}`}>🔄</span>
              <span>{isRefreshingQuotes ? 'Syncing...' : 'Refresh Quotes'}</span>
            </button>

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
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition cursor-pointer"
            >
              + Screener / All Shares
            </button>
          </div>
        </div>

        {/* Quick Add Custom Ticker Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Quick Bookmark Any Share:</span>
            <div className="flex gap-1.5">
              {['TSLA', 'AAPL', 'NVDA', 'MSFT', 'AMZN', 'KO', 'PLTR'].map((preset) => (
                <button
                  key={preset}
                  onClick={() => {
                    if (!bookmarks.includes(preset)) {
                      toggleBookmark(preset);
                      addToast(`Bookmarked ${preset}!`, 'success');
                    }
                  }}
                  className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border transition cursor-pointer ${
                    bookmarks.includes(preset)
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {bookmarks.includes(preset) ? `✓ ${preset}` : `+ ${preset}`}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddCustomBookmark} className="flex items-center gap-2">
            <input
              type="text"
              value={quickAddSymbol}
              onChange={(e) => setQuickAddSymbol(e.target.value.toUpperCase())}
              placeholder="Enter symbol (e.g. BABA)"
              className="w-44 px-3 py-1.5 text-xs bg-slate-50 focus:bg-white border border-slate-300 rounded-lg font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 transition"
            />
            <button
              type="submit"
              disabled={!quickAddSymbol.trim()}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-lg shadow-sm transition disabled:opacity-50 cursor-pointer"
            >
              ★ Bookmark
            </button>
          </form>
        </div>

        {/* Empty State */}
        {bookmarks.length === 0 && (
          <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center max-w-lg mx-auto space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-500 mx-auto flex items-center justify-center text-2xl font-bold">
              ★
            </div>
            <h3 className="text-lg font-bold text-slate-900">Aapki Watchlist Khali Hai</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tesla, Apple, Nvidia ya kisi bhi share ko bookmark karein. Sharks TrueFind platform live monitor karega aur signal aane par Green ya Red signal alert dega.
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
            const live = liveQuotes[symbol];
            const defaultAsset = DEFAULT_MARKET_ASSETS.find((a) => a.symbol === symbol);

            const displayPrice = live?.price ?? defaultAsset?.defaultPrice ?? 150.0;
            const displayChange = live?.changePercent ?? live?.change ?? '+1.20%';
            const isUp = live?.isUp ?? true;
            const displayName = defaultAsset?.name ?? `${symbol} Equity`;
            const displayCategory = defaultAsset?.category ? defaultAsset.category.toUpperCase() : 'COMMON STOCK';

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
                        <span className="text-xs text-slate-500 font-medium">{displayName}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] text-slate-400 font-mono">
                          {displayCategory}
                        </span>
                        <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 rounded font-mono font-bold">
                          ● Finnhub Live
                        </span>
                      </div>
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

                  {/* Realtime Live Price from API */}
                  <div className="flex items-baseline justify-between my-3.5">
                    <div>
                      <span className="text-xs text-slate-400 block font-medium">FINNHUB LIVE PRICE</span>
                      <span className="text-2xl font-black font-mono text-slate-900 tracking-tight">
                        ${typeof displayPrice === 'number'
                          ? displayPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                          : displayPrice}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                        isUp ? 'text-emerald-700 bg-emerald-50 border border-emerald-200' : 'text-rose-700 bg-rose-50 border border-rose-200'
                      }`}
                    >
                      {displayChange}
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
                        Sharks TrueFind platform is actively monitoring <strong className="text-slate-900">{symbol}</strong>. Jab tak admin ya platform signal issue nahi karega, yeh neutral rahega.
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
                    onClick={() => onNavigate('buffett', symbol)}
                    className="p-2.5 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold rounded-xl border border-amber-200 transition cursor-pointer"
                    title={`Audit ${symbol} under Warren Buffett 7-Pillar Strategy`}
                  >
                    🏛️
                  </button>

                  <button
                    onClick={() => onNavigate('terminal', symbol)}
                    className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
                    title={`Open ${symbol} in Chart Terminal`}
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
