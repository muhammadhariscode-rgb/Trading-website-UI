import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { SignalsContext } from './signalsContextDef';

// Initially NO SIGNALS exist. Until admin/platform dispatches a signal, assets stay in "Waiting for Signal" (neutral).
const DEFAULT_SIGNALS = {};
const DEFAULT_BOOKMARKS = ['TSLA'];

export function SignalsProvider({ children }) {
  const { addToast } = useAuth();

  // Bookmarks state (saved in localStorage)
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const stored = localStorage.getItem('stf_user_bookmarks') || localStorage.getItem('nexus_user_bookmarks');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error reading bookmarks from localStorage:', e);
    }
    return DEFAULT_BOOKMARKS;
  });

  // Platform Signals state: Empty by default until Admin or Platform explicitly dispatches a signal!
  const [signals, setSignals] = useState(() => {
    try {
      const stored = localStorage.getItem('stf_platform_signals') || localStorage.getItem('nexus_platform_signals_v2');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error reading platform signals:', e);
    }
    return DEFAULT_SIGNALS;
  });

  // Admin signal dispatcher modal
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [selectedAssetForAdmin, setSelectedAssetForAdmin] = useState('TSLA');

  // Sync bookmarks to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('stf_user_bookmarks', JSON.stringify(bookmarks));
      localStorage.setItem('nexus_user_bookmarks', JSON.stringify(bookmarks));
    } catch (e) {
      console.error('Failed to sync bookmarks:', e);
    }
  }, [bookmarks]);

  // Sync signals to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('stf_platform_signals', JSON.stringify(signals));
      localStorage.setItem('nexus_platform_signals_v2', JSON.stringify(signals));
    } catch (e) {
      console.error('Failed to sync platform signals:', e);
    }
  }, [signals]);

  // Toggle bookmark helper
  const toggleBookmark = (symbol) => {
    if (bookmarks.includes(symbol)) {
      setBookmarks((prev) => prev.filter((s) => s !== symbol));
      addToast(`${symbol} removed from your Bookmarks Watchlist.`, 'info');
    } else {
      setBookmarks((prev) => [...prev, symbol]);
      addToast(`★ ${symbol} added to Bookmarks! Waiting for platform signals.`, 'success');
    }
  };

  const isBookmarked = (symbol) => bookmarks.includes(symbol);

  // Dispatch / Change signal for an asset (Admin functionality)
  const dispatchAdminSignal = (symbol, newSignalData) => {
    const updated = {
      symbol,
      ...newSignalData,
      updatedAt: 'Just Now',
      adminDispatchedBy: 'Platform Admin Desk'
    };

    setSignals((prev) => ({
      ...prev,
      [symbol]: updated
    }));

    const isBuy = updated.action === 'BUY';
    const toastMsg = isBuy
      ? `🟢 SIGNAL ISSUED: Platform dispatched BUY (Green) for ${symbol}! Target: $${updated.targetPrice}`
      : `🔴 SIGNAL ISSUED: Platform dispatched SELL (Red) for ${symbol}! Target: $${updated.targetPrice}`;

    addToast(toastMsg, isBuy ? 'success' : 'error');
  };

  // Revoke / Reset signal back to neutral (No signal yet / Waiting)
  const revokeAdminSignal = (symbol) => {
    setSignals((prev) => {
      const updated = { ...prev };
      delete updated[symbol];
      return updated;
    });
    addToast(`Signal reset for ${symbol}. Asset is now in neutral state (Waiting for signal).`, 'info');
  };

  // Quick 1-click toggle for fast testing: Neutral -> BUY (Green) -> SELL (Red) -> Neutral
  const toggleSignalAction = (symbol) => {
    const current = signals[symbol];

    if (!current) {
      // Step 1: Dispatch BUY (Green)
      dispatchAdminSignal(symbol, {
        action: 'BUY',
        targetPrice: 144.50,
        stopLoss: 135.20,
        type: 'Fibonacci 61.8% Golden Buy Flash',
        confidence: 94,
        reason: 'Admin issued BUY signal: Strong golden ratio bounce confirmed on 1H chart.'
      });
    } else if (current.action === 'BUY') {
      // Step 2: Dispatch SELL (Red)
      dispatchAdminSignal(symbol, {
        action: 'SELL',
        targetPrice: 128.00,
        stopLoss: 141.50,
        type: 'RSI Resistance Rejection Sell Flash',
        confidence: 89,
        reason: 'Admin issued SELL signal: Major resistance rejection detected. Exit / Short recommended.'
      });
    } else {
      // Step 3: Reset back to Neutral (Waiting)
      revokeAdminSignal(symbol);
    }
  };

  return (
    <SignalsContext.Provider
      value={{
        bookmarks,
        signals,
        isAdminModalOpen,
        selectedAssetForAdmin,
        setIsAdminModalOpen,
        setSelectedAssetForAdmin,
        toggleBookmark,
        isBookmarked,
        dispatchAdminSignal,
        revokeAdminSignal,
        toggleSignalAction
      }}
    >
      {children}
    </SignalsContext.Provider>
  );
}

export { SignalsContext };
export { useSignals } from './useSignals';
