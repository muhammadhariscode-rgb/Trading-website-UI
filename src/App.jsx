import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SignalsPage from './pages/SignalsPage';
import MarketsPage from './pages/MarketsPage';
import PricingPage from './pages/PricingPage';
import BookmarksPage from './pages/BookmarksPage';
import BuffettPage from './pages/BuffettPage';
import SignalAdminModal from './components/SignalAdminModal';
import { useSignals } from './context/SignalsContext';
import AuthModal from './components/AuthModal';
import AccountModal from './components/AccountModal';
import QuickTradeModal from './components/QuickTradeModal';
import NotificationToast from './components/NotificationToast';

// --- Pure SVG Financial Icons ---
const Icons = {
  TrendingUp: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
      <polyline points="17 6 23 6 23 12"></polyline>
    </svg>
  ),
  TrendingDown: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
      <polyline points="17 18 23 18 23 12"></polyline>
    </svg>
  ),
  BarChart3: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="20" x2="12" y2="10"></line>
      <line x1="18" y1="20" x2="18" y2="4"></line>
      <line x1="6" y1="20" x2="6" y2="16"></line>
    </svg>
  ),
  Activity: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
    </svg>
  ),
  ShieldAlert: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
  ),
  Zap: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
    </svg>
  ),
  Clock: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
  ),
  Crosshair: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="22" y1="12" x2="18" y2="12"></line>
      <line x1="6" y1="12" x2="2" y2="12"></line>
      <line x1="12" y1="6" x2="12" y2="2"></line>
      <line x1="12" y1="22" x2="12" y2="18"></line>
    </svg>
  ),
  Layers: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
      <polyline points="2 17 12 22 22 17"></polyline>
      <polyline points="2 12 12 17 22 12"></polyline>
    </svg>
  ),
  Sliders: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="21" x2="4" y2="14"></line>
      <line x1="4" y1="10" x2="4" y2="3"></line>
      <line x1="12" y1="21" x2="12" y2="12"></line>
      <line x1="12" y1="8" x2="12" y2="3"></line>
      <line x1="20" y1="21" x2="20" y2="16"></line>
      <line x1="20" y1="12" x2="20" y2="3"></line>
      <line x1="1" y1="14" x2="7" y2="14"></line>
      <line x1="9" y1="8" x2="15" y2="8"></line>
      <line x1="17" y1="16" x2="23" y2="16"></line>
    </svg>
  ),
  RefreshCw: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10"></polyline>
      <polyline points="1 20 1 14 7 14"></polyline>
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
    </svg>
  ),
  ArrowUpRight: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="7" y1="17" x2="17" y2="7"></line>
      <polyline points="7 7 17 7 17 17"></polyline>
    </svg>
  ),
  Info: () => (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="16" x2="12" y2="12"></line>
      <line x1="12" y1="8" x2="12.01" y2="8"></line>
    </svg>
  )
};

// Helper to draw clean financial signal pill badge
function drawSignalBadge(ctx, x, y, text, color, bg) {
  ctx.save();
  ctx.font = 'bold 10px -apple-system, BlinkMacSystemFont, monospace';
  const textWidth = ctx.measureText(text).width;
  const bW = textWidth + 16;
  const bH = 20;

  ctx.fillStyle = bg;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  
  // Rounded rect
  const r = 4;
  ctx.beginPath();
  ctx.roundRect(x - bW / 2, y - bH / 2, bW, bH, r);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 3.5);
  ctx.restore();
}

// Generate realistic candlestick data for Tesla
function generateCandles(count = 65) {
  const data = [];
  const now = Date.now();
  const step = 60 * 60 * 1000; // 1-hour candles

  for (let i = 0; i < count; i++) {
    const time = new Date(now - (count - i) * step);
    const trend = (i / count) * 16.5 + (Math.sin(i / 4) * 2.2);
    const base = 121.8 + trend;
    const variation = (Math.random() - 0.47) * 2.4;
    
    const open = Math.round((base + variation) * 100) / 100;
    const close = Math.round((open + (Math.random() - 0.45) * 3.2) * 100) / 100;
    const high = Math.round((Math.max(open, close) + Math.random() * 1.8) * 100) / 100;
    const low = Math.round((Math.min(open, close) - Math.random() * 1.6) * 100) / 100;
    const volume = Math.floor(180000 + Math.random() * 650000);

    data.push({
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: time.toLocaleDateString([], { month: 'short', day: 'numeric' }),
      open,
      high,
      low,
      close,
      volume,
      isUp: close >= open
    });
  }

  // Ensure last candle is active at $138.45
  const last = data[data.length - 1];
  last.close = 138.45;
  last.high = 139.10;
  last.low = 137.20;
  last.isUp = last.close >= last.open;

  return data;
}

export default function App() {
  const { currentUser, openAuthModal, addToast, updateProfile } = useAuth();
  const { isBookmarked, toggleBookmark, signals, setIsAdminModalOpen } = useSignals();
  const [activePage, setActivePage] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    if (['home', 'terminal', 'buffett', 'login', 'register', 'signals', 'bookmarks', 'markets', 'pricing'].includes(hash)) {
      return hash;
    }
    return 'home';
  });
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);

  // Sync hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && ['home', 'terminal', 'buffett', 'login', 'register', 'signals', 'bookmarks', 'markets', 'pricing'].includes(hash)) {
        setActivePage(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handlePageChange = (page) => {
    setActivePage(page);
    window.location.hash = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [candles, setCandles] = useState(() => generateCandles(65));
  const [activeTimeframe, setActiveTimeframe] = useState('1H');
  const [hoveredCandle, setHoveredCandle] = useState(null);
  const [livePrice, setLivePrice] = useState(138.45);
  const [showFib, setShowFib] = useState(true);
  const [showEMA, setShowEMA] = useState(true);
  const [showSignals, setShowSignals] = useState(true);
  const canvasRef = useRef(null);

  // Live price ticker simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setLivePrice((prev) => {
        const delta = (Math.random() - 0.48) * 0.15;
        const newPrice = Math.round((prev + delta) * 100) / 100;
        return Math.max(137.8, Math.min(139.05, newPrice));
      });
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  // Quick action trading handlers with Auth verification
  const handleExecuteBuyTSLA = () => {
    if (!currentUser) {
      openAuthModal('login', 'Please sign in to execute live or paper trading orders.');
      return;
    }
    const cost = 10 * livePrice;
    if (currentUser.balance < cost) {
      addToast(`Insufficient cash: Order requires $${cost.toFixed(2)}, current balance is $${currentUser.balance.toFixed(2)}`, 'error');
      return;
    }
    updateProfile({
      balance: currentUser.balance - cost,
      buyingPower: Math.max(0, (currentUser.balance - cost) * 2)
    });
    addToast(`Order Executed! Bought 10 TSLA @ $${livePrice.toFixed(2)} for $${cost.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 'success');
  };

  const handleSetAlert = () => {
    if (!currentUser) {
      openAuthModal('login', 'Please sign in to configure institutional algorithmic alerts.');
      return;
    }
    addToast('Institutional Resistance Alert Set: Active for TSLA @ $141.00', 'info');
  };

  // Timeframe change handler
  const handleTimeframeChange = (tf) => {
    setActiveTimeframe(tf);
    setCandles(generateCandles(65));
  };

  // High-Performance Candlestick Canvas Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    const paddingRight = 75; // Price scale
    const paddingBottom = 40; // Time scale
    const chartHeight = height - paddingBottom;
    const chartWidth = width - paddingRight;

    let minPrice = Math.min(...candles.map(c => c.low));
    let maxPrice = Math.max(...candles.map(c => c.high));
    
    minPrice = Math.min(minPrice, 122.0);
    maxPrice = Math.max(maxPrice, 144.0);
    const priceRange = maxPrice - minPrice;

    const getY = (p) => chartHeight - ((p - minPrice) / priceRange) * (chartHeight - 40) - 20;
    const getX = (i) => (i / (candles.length - 1)) * (chartWidth - 40) + 20;

    // Clear background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // Draw horizontal grid lines and prices
    const gridSteps = 8;
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#64748b';
    ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace';
    ctx.textAlign = 'left';

    for (let i = 0; i <= gridSteps; i++) {
      const p = minPrice + (i / gridSteps) * priceRange;
      const y = getY(p);

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(chartWidth, y);
      ctx.stroke();

      ctx.fillText(`$${p.toFixed(2)}`, chartWidth + 10, y + 4);
    }

    // Draw vertical time grid lines
    const timeStep = Math.floor(candles.length / 7);
    for (let i = 0; i < candles.length; i += timeStep) {
      const x = getX(i);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, chartHeight);
      ctx.stroke();

      ctx.fillText(candles[i].time, x - 15, chartHeight + 20);
    }

    // Draw Volume Bars at bottom
    const maxVol = Math.max(...candles.map(c => c.volume));
    const volHeight = 55;
    candles.forEach((c, i) => {
      const x = getX(i);
      const vH = (c.volume / maxVol) * volHeight;
      ctx.fillStyle = c.isUp ? 'rgba(16, 185, 129, 0.22)' : 'rgba(244, 63, 94, 0.22)';
      ctx.fillRect(x - 3.5, chartHeight - vH, 7, vH);
    });

    // Draw Fibonacci Retracement Levels if toggled
    if (showFib) {
      const fibLevels = [
        { label: 'Fib 1.0 (Target Sell) 143.20', price: 143.2, color: 'rgba(239, 68, 68, 0.85)', dash: [4, 4] },
        { label: 'Fib 0.618 (Golden Pocket) 135.50', price: 135.5, color: 'rgba(234, 179, 8, 0.85)', dash: [3, 3] },
        { label: 'Fib 0.50 133.15', price: 133.15, color: 'rgba(59, 130, 246, 0.6)', dash: [2, 2] },
        { label: 'Fib 0.0 (Target Buy) 123.10', price: 123.1, color: 'rgba(16, 185, 129, 0.85)', dash: [4, 4] },
      ];

      fibLevels.forEach(fib => {
        const y = getY(fib.price);
        ctx.save();
        ctx.setLineDash(fib.dash);
        ctx.strokeStyle = fib.color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(chartWidth, y);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = fib.color;
        ctx.font = '600 10px monospace';
        ctx.fillText(fib.label, 12, y - 4);
      });
    }

    // Draw EMA 20 Smooth Curve if toggled
    if (showEMA) {
      ctx.beginPath();
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 1.8;
      candles.forEach((c, i) => {
        const x = getX(i);
        const emaPrice = c.close * 0.985 + (i * 0.08);
        const y = getY(emaPrice);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      ctx.fillStyle = '#2563eb';
      ctx.font = '600 10px -apple-system, sans-serif';
      ctx.fillText('EMA 20 ($125.2 Buy Zone)', chartWidth - 170, 26);
    }

    // Draw Candlesticks
    const candleWidth = 7;
    candles.forEach((c, i) => {
      const x = getX(i);
      const openY = getY(c.open);
      const closeY = getY(c.close);
      const highY = getY(c.high);
      const lowY = getY(c.low);

      const color = c.isUp ? '#10b981' : '#f43f5e';
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.4;

      // Wick
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // Body
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.max(Math.abs(closeY - openY), 2.5);
      ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyHeight);
    });

    // Draw Active Live Price Line ($138.45)
    const currentY = getY(livePrice);
    ctx.save();
    ctx.setLineDash([5, 3]);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, currentY);
    ctx.lineTo(chartWidth, currentY);
    ctx.stroke();
    ctx.restore();

    // Right-hand live price pill tag
    ctx.fillStyle = '#10b981';
    ctx.fillRect(chartWidth, currentY - 11, 68, 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`$${livePrice.toFixed(2)}`, chartWidth + 34, currentY + 4);

    // Callout Signal Markers on Chart
    if (showSignals) {
      // 1. Fibonacci Buy Flashing Marker @ 123.10
      const fibBuyX = getX(8);
      const fibBuyY = getY(123.10);
      drawSignalBadge(ctx, fibBuyX, fibBuyY, '▲ FIB BUY FLASH $123.10', '#059669', '#ecfdf5');

      // 2. EMA Buy Flash Marker @ 125.20
      const emaBuyX = getX(18);
      const emaBuyY = getY(125.20);
      drawSignalBadge(ctx, emaBuyX, emaBuyY, '▲ EMA BUY FLASH $125.20', '#2563eb', '#eff6ff');

      // 3. RSI Resistance Sell Marker @ 141.00
      const rsiSellX = getX(candles.length - 12);
      const rsiSellY = getY(141.00);
      drawSignalBadge(ctx, rsiSellX, rsiSellY, '▼ RSI RESISTANCE 141.00 [SELL]', '#e11d48', '#fff1f2');
    }

    // Interactive Hover Crosshair
    if (hoveredCandle) {
      const hX = getX(hoveredCandle.index);
      const hY = getY(hoveredCandle.close);

      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;

      // Vertical line
      ctx.beginPath();
      ctx.moveTo(hX, 0);
      ctx.lineTo(hX, chartHeight);
      ctx.stroke();

      // Horizontal line
      ctx.beginPath();
      ctx.moveTo(0, hY);
      ctx.lineTo(chartWidth, hY);
      ctx.stroke();
      ctx.restore();
    }
  }, [candles, hoveredCandle, livePrice, showFib, showEMA, showSignals]);

  // Mouse move handler for chart crosshair
  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const chartWidth = rect.width - 75;

    const index = Math.round(((mouseX - 20) / (chartWidth - 40)) * (candles.length - 1));
    if (index >= 0 && index < candles.length) {
      setHoveredCandle({ ...candles[index], index });
    }
  };

  const handleMouseLeave = () => {
    setHoveredCandle(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased selection:bg-blue-100 flex flex-col">
      
      {/* 1. GLOBAL TOP INSTITUTIONAL NAVIGATION */}
      <Navbar
        activePage={activePage}
        setActivePage={handlePageChange}
        onOpenTrade={() => setIsTradeModalOpen(true)}
      />

      {/* 2. PAGE ROUTING */}
      {activePage === 'home' && (
        <HomePage onNavigate={handlePageChange} />
      )}

      {activePage === 'login' && (
        <LoginPage onNavigate={handlePageChange} />
      )}

      {activePage === 'register' && (
        <RegisterPage onNavigate={handlePageChange} />
      )}

      {activePage === 'buffett' && (
        <BuffettPage onNavigate={handlePageChange} />
      )}

      {activePage === 'signals' && (
        <SignalsPage onNavigate={handlePageChange} onOpenTrade={() => setIsTradeModalOpen(true)} />
      )}

      {activePage === 'bookmarks' && (
        <BookmarksPage onNavigate={handlePageChange} onOpenTrade={() => setIsTradeModalOpen(true)} />
      )}

      {activePage === 'markets' && (
        <MarketsPage onNavigate={handlePageChange} />
      )}

      {activePage === 'pricing' && (
        <PricingPage onNavigate={handlePageChange} />
      )}

      {activePage === 'terminal' && (
        <div className="flex-1 animate-in fade-in duration-150">
          
          {/* TERMINAL SECONDARY METRICS SUB-BAR */}
          <div className="bg-white border-b border-slate-200 px-6 py-2.5 shadow-2xs">
            <div className="max-w-[1680px] mx-auto flex flex-wrap items-center justify-between gap-4">
              
              {/* Asset Pill & Bookmark Button */}
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 rounded-lg px-3 py-1.5 transition">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 tracking-wide">TSLA</span>
                    <span className="text-[11px] text-slate-500 font-medium ml-2">Tesla, Inc. · NASDAQ</span>
                  </div>
                </div>

                <span className="hidden sm:inline-block text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
                  ${livePrice.toFixed(2)} (+2.40%)
                </span>

                {/* Bookmark Toggle Button for TSLA */}
                <button
                  onClick={() => toggleBookmark('TSLA')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
                    isBookmarked('TSLA')
                      ? 'bg-amber-50 text-amber-900 border-amber-300 shadow-2xs'
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
                  }`}
                  title="Bookmark TSLA to receive live Buy/Sell signals in your Watchlist"
                >
                  <span className={isBookmarked('TSLA') ? 'text-amber-500 text-sm' : 'text-slate-400 text-sm'}>★</span>
                  <span>{isBookmarked('TSLA') ? 'Bookmarked' : 'Bookmark TSLA'}</span>
                </button>

                {/* Warren Buffett Quantitative Audit Shortcut */}
                <button
                  onClick={() => handlePageChange('buffett')}
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-amber-300/80 bg-amber-50 hover:bg-amber-100 text-amber-900 transition cursor-pointer shadow-2xs"
                  title="Run Warren Buffett 7-Pillar Quantitative Value Audit with live Finnhub API"
                >
                  <span>🏛️ Buffett Audit</span>
                </button>

                {/* Active Platform Signal Indicator for TSLA */}
                {signals['TSLA'] ? (
                  <button
                    onClick={() => handlePageChange('bookmarks')}
                    className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                      signals['TSLA'].action === 'BUY'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                        : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                    }`}
                    title="Click to view in Bookmarks Watchlist"
                  >
                    <span className={`w-2 h-2 rounded-full ${signals['TSLA'].action === 'BUY' ? 'bg-emerald-500' : 'bg-rose-500'} animate-pulse`}></span>
                    <span>SIGNAL: {signals['TSLA'].action} ({signals['TSLA'].action === 'BUY' ? 'GREEN' : 'RED'})</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handlePageChange('bookmarks')}
                    className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                    title="No signal issued yet by admin. Click to view Watchlist."
                  >
                    <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                    <span>SIGNAL: WAITING (NEUTRAL)</span>
                  </button>
                )}
              </div>

              {/* Quick Metrics Bar */}
              <div className="hidden lg:flex items-center gap-6 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium text-[10px]">MARKET STATUS</span>
                  <span className="font-semibold text-emerald-600 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> LIVE · NASDAQ
                  </span>
                </div>
                <div className="h-6 w-px bg-slate-200"></div>
                <div>
                  <span className="text-slate-400 block font-medium text-[10px]">24H HIGH / LOW</span>
                  <span className="font-semibold font-mono text-slate-700">$141.20 / $122.90</span>
                </div>
                <div className="h-6 w-px bg-slate-200"></div>
                <div>
                  <span className="text-slate-400 block font-medium text-[10px]">VOLUME</span>
                  <span className="font-semibold font-mono text-slate-700">84.62M shares</span>
                </div>
                <div className="h-6 w-px bg-slate-200"></div>
                <div>
                  <span className="text-slate-400 block font-medium text-[10px]">SERVER TIME</span>
                  <span className="font-semibold font-mono text-slate-600">EST 14:22:18</span>
                </div>
              </div>

              {/* Fast Action */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsAdminModalOpen(true)}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-1.5 cursor-pointer"
                  title="Dispatch Admin Signal"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>⚡ Admin Signal</span>
                </button>

                <button
                  onClick={() => setIsTradeModalOpen(true)}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Icons.Zap />
                  <span>Trade TSLA</span>
                </button>
              </div>

            </div>
          </div>

          {/* MAIN CONTAINER */}
          <main className="max-w-[1680px] mx-auto p-4 sm:p-6 space-y-6">

        {/* 2. TICKER HEADER & REALTIME PRICE BAR */}
        <section className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            
            {/* Primary Asset Title & Price */}
            <div className="flex items-baseline gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Tesla</h1>
                <p className="text-xs font-medium text-slate-500 mt-0.5">Automotive & Clean Energy · Large Cap · Beta 2.14</p>
              </div>

              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl sm:text-4xl font-extrabold font-mono text-slate-950 tracking-tight">
                  ${livePrice.toFixed(2)}
                </span>
                <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                  <Icons.TrendingUp /> +$3.24 (+2.40%)
                </span>
              </div>
            </div>

            {/* Chart Toolbar Controls */}
            <div className="flex flex-wrap items-center gap-2">
              
              {/* Timeframes */}
              <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200/80 text-xs font-semibold">
                {['1m', '5m', '15m', '1H', '4H', '1D', '1W'].map((tf) => (
                  <button
                    key={tf}
                    onClick={() => handleTimeframeChange(tf)}
                    className={`px-3 py-1.5 rounded-md transition ${
                      activeTimeframe === tf 
                        ? 'bg-white text-blue-600 font-bold shadow-xs' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>

              {/* Indicator Toggle Pills */}
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  onClick={() => setShowFib(!showFib)}
                  className={`px-3 py-1.5 rounded-lg border font-semibold transition flex items-center gap-1.5 ${
                    showFib 
                      ? 'bg-amber-50 text-amber-800 border-amber-300' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${showFib ? 'bg-amber-500' : 'bg-slate-300'}`}></span>
                  Fibonacci
                </button>

                <button
                  onClick={() => setShowEMA(!showEMA)}
                  className={`px-3 py-1.5 rounded-lg border font-semibold transition flex items-center gap-1.5 ${
                    showEMA 
                      ? 'bg-blue-50 text-blue-800 border-blue-300' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${showEMA ? 'bg-blue-500' : 'bg-slate-300'}`}></span>
                  EMA 20
                </button>

                <button
                  onClick={() => setShowSignals(!showSignals)}
                  className={`px-3 py-1.5 rounded-lg border font-semibold transition flex items-center gap-1.5 ${
                    showSignals 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${showSignals ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                  Signal Overlays
                </button>
              </div>

            </div>

          </div>
        </section>

        {/* 3. VERY LARGE CANDLESTICK CHART SCREEN */}
        <section className="bg-white rounded-xl border border-slate-200/90 shadow-sm overflow-hidden">
          
          {/* Top chart HUD bar with OHLC values */}
          <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-2.5 flex flex-wrap items-center justify-between text-xs font-mono text-slate-600">
            <div className="flex items-center gap-5">
              <span className="font-sans font-bold text-slate-800 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                TSLA · 1-HOUR CANDLES
              </span>
              <span>O: <strong className="text-slate-800">${hoveredCandle ? hoveredCandle.open.toFixed(2) : '136.20'}</strong></span>
              <span>H: <strong className="text-emerald-700">${hoveredCandle ? hoveredCandle.high.toFixed(2) : '139.10'}</strong></span>
              <span>L: <strong className="text-rose-700">${hoveredCandle ? hoveredCandle.low.toFixed(2) : '135.80'}</strong></span>
              <span>C: <strong className="text-slate-900">${hoveredCandle ? hoveredCandle.close.toFixed(2) : livePrice.toFixed(2)}</strong></span>
              <span>VOL: <strong className="text-slate-700">{hoveredCandle ? (hoveredCandle.volume / 1000).toFixed(1) + 'K' : '482.3K'}</strong></span>
            </div>

            <div className="text-slate-400 font-sans text-[11px] hidden md:block">
              Click & drag to inspect · Move mouse across candles for crosshairs
            </div>
          </div>

          {/* Canvas Wrapper */}
          <div className="relative w-full h-[520px] bg-white cursor-crosshair">
            <canvas
              ref={canvasRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="w-full h-full block"
            />

            {/* Quick Chart Watermark */}
            <div className="absolute left-8 bottom-16 pointer-events-none select-none opacity-5">
              <span className="text-8xl font-black font-sans tracking-tighter text-slate-900">TESLA</span>
            </div>

            {/* Live Chart Legend Box */}
            <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-xs border border-slate-200/80 rounded-lg p-2.5 shadow-xs text-xs space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-3 h-0.5 bg-blue-600"></span>
                <span className="text-slate-600 font-medium">EMA (20): $125.20</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-0.5 bg-amber-500"></span>
                <span className="text-slate-600 font-medium">Fib Golden Pocket: $135.50</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-0.5 bg-rose-500"></span>
                <span className="text-slate-600 font-medium">Key Resistance: $141.00</span>
              </div>
            </div>
          </div>

          {/* Bottom chart status strip */}
          <div className="bg-slate-50 border-t border-slate-200/80 px-5 py-2 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span>Timezone: UTC-5 (New York)</span>
              <span>·</span>
              <span>Autoscale: ON</span>
              <span>·</span>
              <span className="text-emerald-600 font-medium">Feed Status: Optimal (99.98%)</span>
            </div>
            <div className="font-mono text-slate-400">
              Interactive HTML5 Engine · Light Theme
            </div>
          </div>
        </section>

        {/* 4. EXACT DETAILS SECTION FROM USER IMAGE */}
        <section className="space-y-5">
          
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
                <Icons.Layers />
                <span>Technical & Quantitative Intelligence Dashboard</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Automated algorithmic analysis & valuation metrics for Tesla (TSLA)</p>
            </div>
            <span className="text-xs bg-slate-100 text-slate-600 font-semibold px-3 py-1 rounded-full border border-slate-200">
              Auto-Synced
            </span>
          </div>

          {/* SECTION A: THE 3 CORE INDICATORS (Fibanach, EMA, RSI) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            {/* 1. FIBONACCI (Fibanach in user image) */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-blue-300 transition duration-150">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <Icons.TrendingUp />
                  </span>
                  <h3 className="font-bold text-slate-900 text-base">Fibanach (Fibonacci)</h3>
                </div>
                <span className="text-[11px] font-semibold text-slate-400">1H FRAME</span>
              </div>

              {/* Status Banner */}
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg mb-4 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block">SIGNAL STATUS</span>
                  <span className="text-sm font-bold text-emerald-800 flex items-center gap-2 mt-0.5">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                    Buy flashing 1 hour
                  </span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-emerald-600 text-white rounded-md shadow-xs">
                  Active Signal
                </span>
              </div>

              {/* Price Targets: 123.1 buy - sel 143.2 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Target Strategy</span>
                  <span className="font-mono font-bold text-slate-900">123.1 buy — sel 143.2</span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">ENTRY / BUY</span>
                    <span className="text-base font-extrabold font-mono text-emerald-600">$123.10</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">TARGET / SELL</span>
                    <span className="text-base font-extrabold font-mono text-blue-600">$143.20</span>
                  </div>
                </div>

                {/* Progress bar to target */}
                <div className="pt-2">
                  <div className="flex justify-between text-[11px] font-medium text-slate-500 mb-1">
                    <span>Progress to Target</span>
                    <span className="font-bold text-emerald-600">+16.3% Potential</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '76%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. EMA */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-blue-300 transition duration-150">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
                    <Icons.Activity />
                  </span>
                  <h3 className="font-bold text-slate-900 text-base">EMA (Moving Average)</h3>
                </div>
                <span className="text-[11px] font-semibold text-slate-400">1D FRAME</span>
              </div>

              {/* Status Banner */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg mb-4 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider block">SIGNAL STATUS</span>
                  <span className="text-sm font-bold text-blue-800 flex items-center gap-2 mt-0.5">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
                    </span>
                    buy flash 1 day
                  </span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-blue-600 text-white rounded-md shadow-xs">
                  Trend Bull
                </span>
              </div>

              {/* Price Targets: buy 125.2 sell 138.2 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Target Strategy</span>
                  <span className="font-mono font-bold text-slate-900">buy 125.2 — sell 138.2</span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">EMA BUY ZONE</span>
                    <span className="text-base font-extrabold font-mono text-emerald-600">$125.20</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">EMA SELL ZONE</span>
                    <span className="text-base font-extrabold font-mono text-blue-600">$138.20</span>
                  </div>
                </div>

                {/* Status description */}
                <div className="pt-2 text-xs text-slate-500 flex items-center justify-between">
                  <span>Golden Crossover Trigger</span>
                  <span className="font-semibold text-slate-700 font-mono">EMA-20 &gt; EMA-50</span>
                </div>
              </div>
            </div>

            {/* 3. RSI */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-rose-300 transition duration-150">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">
                    <Icons.ShieldAlert />
                  </span>
                  <h3 className="font-bold text-slate-900 text-base">RSI (Relative Strength)</h3>
                </div>
                <span className="text-[11px] font-semibold text-slate-400">14 PERIOD</span>
              </div>

              {/* Status Banner: sell */}
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg mb-4 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-rose-700 uppercase tracking-wider block">SIGNAL STATUS</span>
                  <span className="text-sm font-black text-rose-800 uppercase flex items-center gap-2 mt-0.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
                    sell
                  </span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-rose-600 text-white rounded-md shadow-xs">
                  Overbought 74.8
                </span>
              </div>

              {/* Levels: suport 139.1 resistance 141 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Critical Boundaries</span>
                  <span className="font-mono font-bold text-slate-900">Support 139.1 — Resistance 141</span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">SUPPORT (suport)</span>
                    <span className="text-base font-extrabold font-mono text-emerald-600">$139.10</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">RESISTANCE</span>
                    <span className="text-base font-extrabold font-mono text-rose-600">$141.00</span>
                  </div>
                </div>

                <div className="pt-2">
                  <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                    <span>Range Pressure</span>
                    <span className="font-bold text-rose-600">Near Ceiling ($141.0)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                    <div className="bg-rose-500 h-2 rounded-full" style={{ width: '92%' }}></div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* SECTION B: VALUATION, WORBOFFET, TRUMP TRACKER, ROI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* 1. Valuation: Good */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-emerald-300 transition">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Metric Model</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              </div>
              <h4 className="text-base font-bold text-slate-800">Valuation</h4>
              
              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-2xl font-black text-emerald-600 tracking-tight">Good</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Undervalued
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                <span>DCF Model</span>
                <span className="font-semibold text-slate-700">$152 Fair Value</span>
              </div>
            </div>

            {/* 2. worboffet: neutral */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-amber-300 transition">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Buffett Score</span>
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              </div>
              <h4 className="text-base font-bold text-slate-800">worboffet</h4>
              
              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-2xl font-black text-amber-600 tracking-tight">neutral</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                  Hold Watch
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                <span>Moat Rating</span>
                <span className="font-semibold text-slate-700">Moderate / Stable</span>
              </div>
            </div>

            {/* 3. trump tracker: strong buy */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-blue-300 transition">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Policy Sentiment</span>
                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              </div>
              <h4 className="text-base font-bold text-slate-800">trump tracker</h4>
              
              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-2xl font-black text-blue-600 tracking-tight">strong buy</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                  High Catalyst
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                <span>Policy Tailwinds</span>
                <span className="font-semibold text-slate-700">US Mfg + Tech</span>
              </div>
            </div>

            {/* 4. Roi: Good */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-emerald-300 transition">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Return Metric</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              </div>
              <h4 className="text-base font-bold text-slate-800">Roi</h4>
              
              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-2xl font-black text-emerald-600 tracking-tight">Good</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  +24.8% Projected
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                <span>Annualized Alpha</span>
                <span className="font-semibold text-emerald-600 font-mono">+5.2% vs SPY</span>
              </div>
            </div>

          </div>

          {/* SECTION C: MULTI-TIMEFRAME SIGNALS MATRIX (Cobine 1 year, combine 1 mount, week, day, 4 hour) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">Timeframe Horizon Matrix (Combine Signals)</h3>
                <p className="text-xs text-slate-500">Comprehensive multi-duration algorithmic consensus for Tesla</p>
              </div>
              <span className="text-xs text-slate-400 font-medium">Realtime Aggregated</span>
            </div>

            {/* The 5 Timeframe Cards from Image */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              
              {/* 1. Cobine 1 year: Good */}
              <div className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200/90 rounded-xl p-4 transition text-center">
                <span className="text-xs font-semibold text-slate-500 block mb-1">Cobine 1 year</span>
                <div className="my-2">
                  <span className="inline-block px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-black text-sm tracking-wide">
                    Good
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium block">Long-term Bullish</span>
              </div>

              {/* 2. combine 1 mount: bad invenstment */}
              <div className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200/90 rounded-xl p-4 transition text-center">
                <span className="text-xs font-semibold text-slate-500 block mb-1">combine 1 mount</span>
                <div className="my-2">
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 font-black text-xs tracking-wide">
                    bad invenstment
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium block">1M Pullback Alert</span>
              </div>

              {/* 3. week: neutral */}
              <div className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200/90 rounded-xl p-4 transition text-center">
                <span className="text-xs font-semibold text-slate-500 block mb-1">week</span>
                <div className="my-2">
                  <span className="inline-block px-3 py-1 rounded-lg bg-amber-100 text-amber-800 font-black text-sm tracking-wide">
                    neutral
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium block">Consolidation Band</span>
              </div>

              {/* 4. day: bad */}
              <div className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200/90 rounded-xl p-4 transition text-center">
                <span className="text-xs font-semibold text-slate-500 block mb-1">day</span>
                <div className="my-2">
                  <span className="inline-block px-3 py-1 rounded-lg bg-rose-100 text-rose-800 font-black text-sm tracking-wide">
                    bad
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium block">Intraday Distribution</span>
              </div>

              {/* 5. 4 hour: nutral (neutral) */}
              <div className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200/90 rounded-xl p-4 transition text-center col-span-2 sm:col-span-1">
                <span className="text-xs font-semibold text-slate-500 block mb-1">4 hour</span>
                <div className="my-2">
                  <span className="inline-block px-3 py-1 rounded-lg bg-amber-100 text-amber-800 font-black text-sm tracking-wide">
                    nutral
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium block">Waiting for 1H Fib</span>
              </div>

            </div>

          </div>

          {/* SECTION D: EXECUTIVE SUMMARY & ONE-CLICK EXECUTION BAR */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-5 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">Trading Strategy Consensus</span>
              </div>
              <p className="text-sm font-medium text-slate-200">
                Tesla (TSLA) is testing resistance at <span className="font-mono font-bold text-white">$141.00</span> with an active <span className="text-emerald-400 font-bold">1H Fibonacci Buy Flashing</span> target of <span className="font-mono font-bold text-white">$143.20</span>.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleExecuteBuyTSLA}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white font-bold text-xs rounded-lg shadow-sm transition flex items-center gap-1.5 cursor-pointer"
              >
                <Icons.TrendingUp />
                Execute Buy TSLA @ ${livePrice.toFixed(2)}
              </button>
              <button
                onClick={handleSetAlert}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 active:scale-98 text-slate-200 font-semibold text-xs rounded-lg transition border border-slate-600 flex items-center gap-1.5 cursor-pointer"
              >
                <Icons.Zap />
                Set Alert @ $141.00 Resistance
              </button>
            </div>
          </div>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="mt-12 border-t border-slate-200 bg-white py-6 px-6 text-center text-xs text-slate-500">
        <div className="max-w-[1680px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <p>© 2026 Nexus Trading Platform · High-frequency quantitative analytics engine</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Market Data delayed by 0s (Real-Time)</span>
            <span>·</span>
            <span>Security: 256-Bit SSL</span>
            <span>·</span>
            <span>Trading Terminal Mode: Light</span>
          </div>
        </div>
      </footer>

        </div>
      )}

      {/* 5. AUTHENTICATION, SIGNALS ADMIN & TRADING MODALS */}
      <SignalAdminModal />
      <AuthModal />
      <AccountModal />
      <QuickTradeModal
        isOpen={isTradeModalOpen}
        onClose={() => setIsTradeModalOpen(false)}
        currentPrice={livePrice}
      />
      <NotificationToast />

    </div>
  );
}
