import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function QuickTradeModal({
  isOpen,
  onClose,
  symbol = 'TSLA',
  currentPrice = 138.45,
  onTradeFilled
}) {
  const { currentUser, openAuthModal, addToast, updateProfile } = useAuth();

  const [side, setSide] = useState('buy'); // 'buy' | 'sell'
  const [orderType, setOrderType] = useState('market'); // 'market' | 'limit'
  const [shares, setShares] = useState(10);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const totalCost = shares * currentPrice;

  const handleExecute = (e) => {
    e.preventDefault();

    // Check auth
    if (!currentUser) {
      onClose();
      openAuthModal('login', `Please sign in or create an account to execute trades for ${symbol}.`);
      return;
    }

    if (side === 'buy' && totalCost > currentUser.balance) {
      addToast(
        `Insufficient funds. Trade requires $${totalCost.toFixed(2)} but cash balance is $${currentUser.balance.toFixed(2)}`,
        'error'
      );
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      const newBalance =
        side === 'buy'
          ? currentUser.balance - totalCost
          : currentUser.balance + totalCost;

      updateProfile({
        balance: Math.max(0, newBalance),
        buyingPower: Math.max(0, newBalance * 2)
      });

      const tradeRecord = {
        id: `ord_${Date.now()}`,
        symbol,
        side,
        shares,
        price: currentPrice,
        cost: totalCost,
        type: orderType,
        timestamp: new Date().toLocaleTimeString()
      };

      if (onTradeFilled) {
        onTradeFilled(tradeRecord);
      }

      addToast(
        `Order Filled! ${side.toUpperCase()} ${shares} ${symbol} @ $${currentPrice.toFixed(2)} ($${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })})`,
        'success'
      );
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-10">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm tracking-tight">Institutional Order Ticket</span>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
              {symbol} · ${typeof currentPrice === 'number' ? currentPrice.toFixed(2) : currentPrice}
            </span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition cursor-pointer">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleExecute} className="p-5 space-y-4">
          
          {/* Buy / Sell Tabs */}
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setSide('buy')}
              className={`py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                side === 'buy'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Buy / Long
            </button>
            <button
              type="button"
              onClick={() => setSide('sell')}
              className={`py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                side === 'sell'
                  ? 'bg-rose-600 text-white shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sell / Short
            </button>
          </div>

          {/* Order Type Selector */}
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Order Execution</span>
            <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setOrderType('market')}
                className={`px-2 py-0.5 rounded cursor-pointer ${orderType === 'market' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
              >
                Market
              </button>
              <button
                type="button"
                onClick={() => setOrderType('limit')}
                className={`px-2 py-0.5 rounded cursor-pointer ${orderType === 'limit' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
              >
                Limit
              </button>
            </div>
          </div>

          {/* Quantity Controls */}
          <div>
            <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
              <span>Quantity (Shares)</span>
              <span className="text-[11px] font-mono text-slate-500">
                {symbol} @ ${typeof currentPrice === 'number' ? currentPrice.toFixed(2) : currentPrice}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShares(Math.max(1, shares - 5))}
                className="w-9 h-9 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                max="10000"
                value={shares}
                onChange={(e) => setShares(Math.max(1, parseInt(e.target.value) || 1))}
                className="flex-1 text-center font-mono font-bold text-sm py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setShares(shares + 5)}
                className="w-9 h-9 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
              >
                +
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5 mt-2">
              {[5, 10, 50, 100].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setShares(num)}
                  className={`text-[11px] font-semibold py-1 rounded-md border cursor-pointer ${
                    shares === num
                      ? 'bg-blue-50 border-blue-400 text-blue-700 font-bold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {num} qty
                </button>
              ))}
            </div>
          </div>

          {/* Trade Summary */}
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs space-y-1.5">
            <div className="flex justify-between text-slate-600">
              <span>Estimated Value:</span>
              <span className="font-mono font-bold text-slate-900">${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Account Status:</span>
              {currentUser ? (
                <span className="font-semibold text-emerald-600">{currentUser.name} (Verified)</span>
              ) : (
                <span className="font-semibold text-amber-600">Guest (Login required)</span>
              )}
            </div>
            {currentUser && (
              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>Available Cash:</span>
                <span className="font-mono">${currentUser.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
            )}
          </div>

          {/* Action Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-2.5 font-bold text-xs rounded-xl shadow transition flex items-center justify-center gap-2 cursor-pointer ${
              side === 'buy'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-rose-600 hover:bg-rose-700 text-white'
            }`}
          >
            {isSubmitting ? (
              <span>Routing Order to NASDAQ...</span>
            ) : currentUser ? (
              <span>Confirm {side === 'buy' ? 'Buy Order' : 'Sell Order'}</span>
            ) : (
              <span>Sign In to Authorize Trade</span>
            )}
          </button>
        </form>

      </div>
    </div>
  );
}
