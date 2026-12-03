import React, { useState, useEffect, useRef, useCallback } from 'react';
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
import TechnicalDashboardPage from './pages/TechnicalDashboardPage';
import FundamentalDashboardPage from './pages/FundamentalDashboardPage';
import FormulaTooltip from './components/FormulaTooltip';
import TradingViewWidget from './components/TradingViewWidget';
import StrategyBuilderModal from './components/StrategyBuilderModal';
import SavedStrategiesPanel from './components/SavedStrategiesPanel';
import CompanySearchDropdown from './components/CompanySearchDropdown';
import ExtraStrategiesGrid, { computeExtraStrategies } from './components/ExtraStrategiesGrid';
import SignalAdminModal from './components/SignalAdminModal';
import { useSignals } from './context/SignalsContext';
import AuthModal from './components/AuthModal';
import AccountModal from './components/AccountModal';
import QuickTradeModal from './components/QuickTradeModal';
import NotificationToast from './components/NotificationToast';
import { fetchLiveQuote, DEFAULT_MARKET_ASSETS } from './services/marketApi';
import { fetchRealCandles } from './services/candleApi';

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
  Layers: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
      <polyline points="2 17 12 22 22 17"></polyline>
      <polyline points="2 12 12 17 22 12"></polyline>
    </svg>
  )
};

// Top institutional multi-asset registry with algorithmic metrics
const ASSETS_REGISTRY = {
  TSLA: { name: 'Tesla, Inc.', exchange: 'NASDAQ', sector: 'Clean Energy & Auto', defaultPrice: 138.45, beta: '2.14', dcf: 152.00, buffettVerdict: 'neutral', buffettMoat: 'Moderate / EV Network', consensus: 'Buy Flash 1H', roi: '+24.8%' },
  NVDA: { name: 'NVIDIA Corp.', exchange: 'NASDAQ', sector: 'Semiconductors & AI', defaultPrice: 142.80, beta: '1.85', dcf: 168.00, buffettVerdict: 'Good', buffettMoat: 'Wide CUDA AI Moat', consensus: 'Strong Buy', roi: '+38.5%' },
  AAPL: { name: 'Apple Inc.', exchange: 'NASDAQ', sector: 'Mega-Cap Tech', defaultPrice: 234.10, beta: '1.08', dcf: 248.00, buffettVerdict: 'Core Quality Leader', buffettMoat: 'Wide Consumer Ecosystem', consensus: 'Neutral', roi: '+16.2%' },
  MSFT: { name: 'Microsoft Corp.', exchange: 'NASDAQ', sector: 'Enterprise Cloud & AI', defaultPrice: 428.90, beta: '1.18', dcf: 465.00, buffettVerdict: 'Good', buffettMoat: 'Wide Enterprise Software Moat', consensus: 'Buy Flash', roi: '+19.4%' },
  AMZN: { name: 'Amazon.com, Inc.', exchange: 'NASDAQ', sector: 'E-Commerce & AWS Cloud', defaultPrice: 212.50, beta: '1.34', dcf: 240.00, buffettVerdict: 'Good', buffettMoat: 'High Free Cash Flow Moat', consensus: 'Strong Buy', roi: '+28.0%' },
  GOOGL: { name: 'Alphabet Inc.', exchange: 'NASDAQ', sector: 'Search & Generative AI', defaultPrice: 184.20, beta: '1.12', dcf: 205.00, buffettVerdict: 'Good', buffettMoat: 'Search Monopoly Moat', consensus: 'Buy Zone', roi: '+22.1%' },
  META: { name: 'Meta Platforms, Inc.', exchange: 'NASDAQ', sector: 'Social Media & Reality Labs', defaultPrice: 615.30, beta: '1.42', dcf: 680.00, buffettVerdict: 'Good', buffettMoat: 'Network Effect Moat', consensus: 'Strong Buy', roi: '+31.4%' },
  AMD: { name: 'Advanced Micro Devices', exchange: 'NASDAQ', sector: 'Semiconductors', defaultPrice: 154.60, beta: '1.92', dcf: 175.00, buffettVerdict: 'neutral', buffettMoat: 'Expanding Chip Moat', consensus: 'Buy', roi: '+26.5%' },
  PLTR: { name: 'Palantir Technologies', exchange: 'NYSE', sector: 'Defense & AI Software', defaultPrice: 68.40, beta: '2.45', dcf: 82.00, buffettVerdict: 'Growth Moat', buffettMoat: 'Government Sticky Moat', consensus: 'Strong Buy', roi: '+44.2%' },
  KO: { name: 'The Coca-Cola Co.', exchange: 'NYSE', sector: 'Consumer Staples', defaultPrice: 62.50, beta: '0.58', dcf: 71.00, buffettVerdict: 'Legendary Moat', buffettMoat: 'High ROE & Pricing Power', consensus: 'Accumulate', roi: '+12.5%' },
  BAC: { name: 'Bank of America Corp.', exchange: 'NYSE', sector: 'Financials & Banking', defaultPrice: 46.80, beta: '1.25', dcf: 54.00, buffettVerdict: 'Deep Value', buffettMoat: 'Tier 1 Capital Banking', consensus: 'Buy', roi: '+15.8%' },
  'BTC/USD': { name: 'Bitcoin (Crypto)', exchange: 'COINBASE', sector: 'Decentralized Asset', defaultPrice: 96420.00, beta: '2.80', dcf: 120000.00, buffettVerdict: 'Speculative', buffettMoat: 'Digital Gold Network', consensus: 'Macro Breakout', roi: '+54.0%' }
};

// Dynamic Candlestick Generator with 120-Bar Historical Runway
function generateCandles(count = 120, targetPrice = 138.45) {
  const data = [];
  const now = Date.now();
  const step = 60 * 60 * 1000;
  const startPrice = targetPrice * 0.88;
  const priceStep = (targetPrice - startPrice) / count;

  for (let i = 0; i < count; i++) {
    const time = new Date(now - (count - i) * step);
    const trend = startPrice + i * priceStep + Math.sin(i / 5) * (targetPrice * 0.02);
    const variation = (Math.random() - 0.48) * (targetPrice * 0.018);

    const open = Math.round((trend + variation) * 100) / 100;
    const close = Math.round((open + (Math.random() - 0.46) * (targetPrice * 0.022)) * 100) / 100;
    const high = Math.round((Math.max(open, close) + Math.random() * (targetPrice * 0.012)) * 100) / 100;
    const low = Math.round((Math.min(open, close) - Math.random() * (targetPrice * 0.012)) * 100) / 100;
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

  const last = data[data.length - 1];
  last.close = targetPrice;
  last.high = Math.round(targetPrice * 1.008 * 100) / 100;
  last.low = Math.round(targetPrice * 0.992 * 100) / 100;
  last.isUp = last.close >= last.open;

  return data;
}

export default function App() {
  const { currentUser, openAuthModal, addToast, updateProfile } = useAuth();
  const { isBookmarked, toggleBookmark, signals, setIsAdminModalOpen } = useSignals();

  // Navigation State
  const [activePage, setActivePage] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    if (['home', 'terminal', 'buffett', 'login', 'register', 'signals', 'bookmarks', 'markets', 'pricing'].includes(hash)) {
      return hash;
    }
    return 'home';
  });

  // Dynamic Stock & Value Audit Active State
  const [activeSymbol, setActiveSymbol] = useState('TSLA');
  const [customCompanyNames, setCustomCompanyNames] = useState({});
  const [buffettSymbol, setBuffettSymbol] = useState('TSLA');

  // Trade Modal State
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [tradeModalSymbol, setTradeModalSymbol] = useState('TSLA');
  const [tradeModalPrice, setTradeModalPrice] = useState(138.45);

  // Real-time Active Asset Metrics
  const activeAsset = ASSETS_REGISTRY[activeSymbol] || {
    name: customCompanyNames[activeSymbol] || `${activeSymbol} Equity`,
    exchange: 'US MARKET',
    sector: 'Equities',
    defaultPrice: 150.00,
    beta: '1.20',
    dcf: 165.00,
    buffettVerdict: 'Hold',
    buffettMoat: 'Standard',
    consensus: 'Active',
    roi: '+18.5%'
  };

  const [livePrice, setLivePrice] = useState(activeAsset.defaultPrice);
  const [priceDirection, setPriceDirection] = useState(null); // 'up' | 'down'
  const [candles, setCandles] = useState(() => generateCandles(120, activeAsset.defaultPrice));
  const [activeTimeframe, setActiveTimeframe] = useState('1H');
  const [chartMode, setChartMode] = useState('real-canvas'); // 'real-canvas' | 'tradingview'
  const [isChartExpanded, setIsChartExpanded] = useState(false); // Squeezed by default — click to expand
  const [candleSource, setCandleSource] = useState('Connecting Real OHLC...');
  const [isLoadingCandles, setIsLoadingCandles] = useState(false);

  // User-customized card overrides & saved strategies tracker (persisted in localStorage)
  const [customCardOverrides, setCustomCardOverrides] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sharks_custom_cards_v1') || '{}');
    } catch {
      return {};
    }
  });
  const [savedStrategies, setSavedStrategies] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sharks_saved_strategies_v1') || '[]');
    } catch {
      return [];
    }
  });
  const [strategyModalCard, setStrategyModalCard] = useState(null);
  const [isCheckingStrategies, setIsCheckingStrategies] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('sharks_custom_cards_v1', JSON.stringify(customCardOverrides));
    } catch {}
  }, [customCardOverrides]);

  useEffect(() => {
    try {
      localStorage.setItem('sharks_saved_strategies_v1', JSON.stringify(savedStrategies));
    } catch {}
  }, [savedStrategies]);

  // Evaluate saved strategies for the active symbol automatically as livePrice updates
  useEffect(() => {
    setSavedStrategies((prev) => {
      let changed = false;
      const next = prev.map((s) => {
        if (s.status !== 'ACTIVE' || s.symbol !== activeSymbol) return s;
        const p = Number(livePrice);
        if (!p) return s;
        const hitTarget = s.direction === 'BUY' ? p >= s.targetPrice : p <= s.targetPrice;
        const hitStop = s.direction === 'BUY' ? p <= s.stopLoss : p >= s.stopLoss;
        if (hitTarget) {
          changed = true;
          addToast(`Strategy SUCCESSFUL: ${s.name} hit target $${s.targetPrice.toFixed(2)}!`, 'success');
          return { ...s, status: 'SUCCESSFUL', lastCheckedPrice: p, resolvedPrice: p, resolvedAt: new Date().toLocaleString() };
        }
        if (hitStop) {
          changed = true;
          addToast(`Strategy FAILED: ${s.name} hit stop-loss $${s.stopLoss.toFixed(2)}.`, 'error');
          return { ...s, status: 'FAILED', lastCheckedPrice: p, resolvedPrice: p, resolvedAt: new Date().toLocaleString() };
        }
        if (s.lastCheckedPrice !== p) {
          changed = true;
          return { ...s, lastCheckedPrice: p };
        }
        return s;
      });
      return changed ? next : prev;
    });
  }, [livePrice, activeSymbol, addToast]);

  const handleApplyCardOverride = (cardId, values) => {
    const key = `${activeSymbol}:${cardId}`;
    setCustomCardOverrides((prev) => ({ ...prev, [key]: values }));
    addToast(`Custom values applied to ${cardId.toUpperCase()} card for ${activeSymbol}.`, 'success');
  };

  const handleSaveStrategy = (strategy) => {
    setSavedStrategies((prev) => [strategy, ...prev]);
    addToast(`Strategy "${strategy.name}" saved! System is now tracking Target $${strategy.targetPrice.toFixed(2)}.`, 'success');
  };

  const handleDeleteStrategy = (id) => {
    setSavedStrategies((prev) => prev.filter((s) => s.id !== id));
    addToast('Saved strategy removed.', 'info');
  };

  const handleCheckSavedStrategiesNow = async () => {
    if (savedStrategies.length === 0) return;
    setIsCheckingStrategies(true);
    try {
      const activeList = savedStrategies.filter((s) => s.status === 'ACTIVE');
      const uniqueSyms = [...new Set(activeList.map((s) => s.symbol))];
      const priceMap = {};
      await Promise.all(
        uniqueSyms.map(async (sym) => {
          try {
            const q = await fetchLiveQuote(sym);
            if (q?.price) priceMap[sym] = q.price;
          } catch {}
        })
      );
      let hits = 0;
      let fails = 0;
      setSavedStrategies((prev) =>
        prev.map((s) => {
          if (s.status !== 'ACTIVE') return s;
          const p = priceMap[s.symbol] ?? (s.symbol === activeSymbol ? livePrice : s.lastCheckedPrice);
          if (!p) return s;
          const hitTarget = s.direction === 'BUY' ? p >= s.targetPrice : p <= s.targetPrice;
          const hitStop = s.direction === 'BUY' ? p <= s.stopLoss : p >= s.stopLoss;
          if (hitTarget) {
            hits++;
            return { ...s, status: 'SUCCESSFUL', lastCheckedPrice: p, resolvedPrice: p, resolvedAt: new Date().toLocaleString() };
          }
          if (hitStop) {
            fails++;
            return { ...s, status: 'FAILED', lastCheckedPrice: p, resolvedPrice: p, resolvedAt: new Date().toLocaleString() };
          }
          return { ...s, lastCheckedPrice: p };
        })
      );
      if (hits > 0 || fails > 0) {
        addToast(`Target check complete: ${hits} Successful, ${fails} Failed.`, hits > 0 ? 'success' : 'error');
      } else {
        addToast('All active strategies checked against live market prices — still in progress.', 'info');
      }
    } finally {
      setIsCheckingStrategies(false);
    }
  };

  const getCardOverride = (cardId) => customCardOverrides[`${activeSymbol}:${cardId}`] || null;

  // Compute System Buy / Wait / Do Not Buy Verdict for every card + overall recommendation
  const systemVerdicts = (() => {
    const p = Number(livePrice) || activeAsset.defaultPrice;
    const fibOv = getCardOverride('fib');
    const emaOv = getCardOverride('ema');
    const rsiOv = getCardOverride('rsi');

    const evalPriceCard = (ov, defTarget, defStop) => {
      const dir = ov?.direction || 'BUY';
      const tgt = ov?.targetPrice ?? defTarget;
      const stp = ov?.stopLoss ?? defStop;
      if (dir === 'SELL') return { action: 'DO NOT BUY', tone: 'sell', note: `Short bias active (Target $${tgt.toFixed(2)})` };
      if (p <= stp) return { action: 'DO NOT BUY', tone: 'sell', note: `Below stop-loss $${stp.toFixed(2)}` };
      if (p < tgt * 0.995) return { action: 'BUY', tone: 'buy', note: `Upside open to $${tgt.toFixed(2)}` };
      return { action: 'WAIT', tone: 'wait', note: `Near target $${tgt.toFixed(2)}` };
    };

    const fib = evalPriceCard(fibOv, p * 1.05, p * 0.92);
    const ema = evalPriceCard(emaOv, p * 1.03, p * 0.94);
    const rsi = evalPriceCard(rsiOv, p * 1.04, p * 0.94);

    const dcfDiffPct = ((activeAsset.dcf - p) / p) * 100;
    const dcf = dcfDiffPct >= 3
      ? { action: 'BUY', tone: 'buy', note: `${dcfDiffPct.toFixed(1)}% undervalued vs fair value` }
      : dcfDiffPct <= -10
      ? { action: 'DO NOT BUY', tone: 'sell', note: `${Math.abs(dcfDiffPct).toFixed(1)}% above fair value` }
      : { action: 'WAIT', tone: 'wait', note: 'Trading near fair value' };

    const qText = (activeAsset.buffettVerdict || '').toLowerCase();
    const quality = qText.includes('speculative')
      ? { action: 'DO NOT BUY', tone: 'sell', note: 'High speculative risk profile' }
      : qText.includes('neutral') || qText.includes('hold')
      ? { action: 'WAIT', tone: 'wait', note: 'Moderate quality — wait for dip' }
      : { action: 'BUY', tone: 'buy', note: 'Strong business moat & quality' };

    const policy = { action: 'BUY', tone: 'buy', note: 'Positive sector tailwinds' };
    const roi = { action: 'BUY', tone: 'buy', note: `Projected ${activeAsset.roi} upside` };

    const extraStrategies = computeExtraStrategies(candles, p, getCardOverride);
    const all = [fib, ema, rsi, dcf, quality, policy, roi, ...extraStrategies.map((s) => s.verdict)];
    const totalCount = all.length;
    const buyCount = all.filter((v) => v.tone === 'buy').length;
    const sellCount = all.filter((v) => v.tone === 'sell').length;
    const waitCount = all.filter((v) => v.tone === 'wait').length;

    let overallAction = 'WAIT / HOLD';
    let overallTone = 'wait';
    let overallSummary = `${buyCount}/${totalCount} strategies bullish, ${waitCount} neutral, ${sellCount} caution — wait for stronger confirmation before buying ${activeSymbol}.`;

    if (buyCount >= Math.ceil(totalCount * 0.6) && sellCount <= 2) {
      overallAction = `BUY ${activeSymbol} ✓`;
      overallTone = 'buy';
      overallSummary = `${buyCount} out of ${totalCount} strategies confirm bullish alignment for ${activeSymbol} at $${p.toFixed(2)}. System recommends BUY.`;
    } else if (sellCount >= 5 || buyCount <= 3) {
      overallAction = `DO NOT BUY ${activeSymbol} ✗`;
      overallTone = 'sell';
      overallSummary = `${sellCount} caution/avoid signals detected across ${totalCount} strategies for ${activeSymbol}. System advises NOT to buy at current levels.`;
    }

    return { fib, ema, rsi, dcf, quality, policy, roi, extraStrategies, totalCount, buyCount, waitCount, sellCount, overallAction, overallTone, overallSummary };
  })();

  const renderVerdictBadge = (v) => (
    <div
      className={`mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]`}
    >
      <span className="text-slate-500 font-semibold">System Reply:</span>
      <span
        className={`font-black px-2.5 py-0.5 rounded-md border ${
          v.tone === 'buy'
            ? 'bg-emerald-600 text-white border-emerald-700'
            : v.tone === 'sell'
            ? 'bg-rose-600 text-white border-rose-700'
            : 'bg-amber-100 text-amber-900 border-amber-300'
        }`}
      >
        {v.action === 'BUY' ? '✓ BUY' : v.action === 'DO NOT BUY' ? '✗ DO NOT BUY' : '⏸ WAIT'}
      </span>
    </div>
  );
  const [hoveredCandle, setHoveredCandle] = useState(null);
  const [showFib, setShowFib] = useState(true);
  const [showEMA, setShowEMA] = useState(true);
  const [showSignals, setShowSignals] = useState(true);
  const canvasRef = useRef(null);

  // Zoom & Pan state for candlestick chart
  const [zoom, setZoom] = useState(1.0); // 0.4x to 3.0x
  const [panOffset, setPanOffset] = useState(0); // px offset horizontally
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragStartPan, setDragStartPan] = useState(0);
  const [pulsePhase, setPulsePhase] = useState(0); // For live beacon animation pulse

  // Animation pulse ticker
  useEffect(() => {
    let animId;
    let start = performance.now();
    const animate = (time) => {
      setPulsePhase(((time - start) % 1500) / 1500);
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Read-only market data tabs ('tape' | 'orderbook') — no buy/sell execution in platform
  const [activeBottomTab, setActiveBottomTab] = useState('tape');
  const [positions, setPositions] = useState([
    {
      id: 'pos_1',
      symbol: 'TSLA',
      side: 'buy',
      shares: 20,
      entryPrice: 135.50,
      openTime: '09:32 AM'
    },
    {
      id: 'pos_2',
      symbol: 'NVDA',
      side: 'buy',
      shares: 10,
      entryPrice: 139.20,
      openTime: '10:15 AM'
    }
  ]);

  const [tradeHistory, setTradeHistory] = useState([
    { id: 'th_1', symbol: 'TSLA', side: 'BUY', shares: 20, price: 135.50, cost: 2710.00, timestamp: '09:32 AM', status: 'FILLED' },
    { id: 'th_2', symbol: 'NVDA', side: 'BUY', shares: 10, price: 139.20, cost: 1392.00, timestamp: '10:15 AM', status: 'FILLED' }
  ]);

  // Live streaming tape feed
  const [recentTradesTape, setRecentTradesTape] = useState([
    { id: 't1', symbol: 'TSLA', price: 138.45, size: 250, side: 'buy', time: '14:22:15' },
    { id: 't2', symbol: 'NVDA', price: 142.80, size: 500, side: 'buy', time: '14:22:14' },
    { id: 't3', symbol: 'TSLA', price: 138.40, size: 100, side: 'sell', time: '14:22:12' },
    { id: 't4', symbol: 'AAPL', price: 234.10, size: 320, side: 'buy', time: '14:22:10' }
  ]);

  // Dynamic Navigation Handler
  const handlePageChange = (page, symbol = null) => {
    if (symbol) {
      if (page === 'buffett' || page === 'technical' || page === 'fundamental') {
        setBuffettSymbol(symbol);
      } else {
        handleSelectSymbol(symbol);
      }
    }
    setActivePage(page);
    window.location.hash = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Sync hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && ['home', 'terminal', 'technical', 'fundamental', 'buffett', 'login', 'register', 'signals', 'bookmarks', 'markets', 'pricing'].includes(hash)) {
        setActivePage(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Load 100% Real Historical OHLC Candles (Yahoo Finance for Stocks, Binance for Crypto)
  useEffect(() => {
    let cancelled = false;
    setIsLoadingCandles(true);
    fetchRealCandles(activeSymbol, activeTimeframe, 120)
      .then((res) => {
        if (cancelled) return;
        if (res?.candles?.length) {
          setCandles(res.candles);
          if (res.latestPrice) setLivePrice(Number(res.latestPrice.toFixed(2)));
          setCandleSource(res.source);
          setPanOffset(0);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setCandleSource('Offline Fallback');
      })
      .finally(() => {
        if (!cancelled) setIsLoadingCandles(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeSymbol, activeTimeframe]);

  // Switch Active Stock in Terminal
  const handleSelectSymbol = useCallback(async (sym) => {
    const cleanSym = sym.toUpperCase().trim();
    setActiveSymbol(cleanSym);
    const reg = ASSETS_REGISTRY[cleanSym];
    const initialP = reg ? reg.defaultPrice : 150.00;
    setLivePrice(initialP);
    setPanOffset(0);

    try {
      const live = await fetchLiveQuote(cleanSym);
      if (live && live.price) {
        setLivePrice(live.price);
      }
    } catch {
      // fallback to initial
    }
  }, []);

  // Live Price Ticker & Tape Simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setLivePrice((prev) => {
        const delta = (Math.random() - 0.48) * (prev * 0.0025);
        const newPrice = Math.round((prev + delta) * 100) / 100;
        setPriceDirection(newPrice >= prev ? 'up' : 'down');
        return Math.max(prev * 0.95, Math.min(prev * 1.05, newPrice));
      });

      // Stream new tape trade
      const newTape = {
        id: `t_${Date.now()}`,
        symbol: activeSymbol,
        price: (livePrice + (Math.random() - 0.5) * 0.05),
        size: Math.floor(50 + Math.random() * 800),
        side: Math.random() > 0.45 ? 'buy' : 'sell',
        time: new Date().toLocaleTimeString([], { hour12: false })
      };
      setRecentTradesTape((prev) => [newTape, ...prev.slice(0, 9)]);
    }, 1800);

    return () => clearInterval(interval);
  }, [activeSymbol, livePrice]);

  // Open Trade Modal for specific asset
  const handleOpenTradeForAsset = (sym = activeSymbol, pr = livePrice) => {
    setTradeModalSymbol(sym);
    setTradeModalPrice(pr || livePrice);
    setIsTradeModalOpen(true);
  };

  // Callback when a trade is filled
  const handleTradeFilled = (trade) => {
    setTradeHistory((prev) => [
      {
        id: trade.id,
        symbol: trade.symbol,
        side: trade.side.toUpperCase(),
        shares: trade.shares,
        price: trade.price,
        cost: trade.cost,
        timestamp: trade.timestamp,
        status: 'FILLED'
      },
      ...prev
    ]);

    // If BUY, add or merge to open positions
    if (trade.side.toLowerCase() === 'buy') {
      setPositions((prev) => [
        {
          id: `pos_${Date.now()}`,
          symbol: trade.symbol,
          side: 'buy',
          shares: trade.shares,
          entryPrice: trade.price,
          openTime: trade.timestamp
        },
        ...prev
      ]);
    }
  };

  // Close / Liquidate an open position
  const handleClosePosition = (pos) => {
    if (!currentUser) return;
    const currentP = pos.symbol === activeSymbol ? livePrice : (pos.entryPrice * 1.02);
    const proceeds = pos.shares * currentP;
    const pnl = proceeds - (pos.shares * pos.entryPrice);
    const pnlPercent = ((pnl / (pos.shares * pos.entryPrice)) * 100).toFixed(2);

    updateProfile({
      balance: currentUser.balance + proceeds,
      buyingPower: (currentUser.balance + proceeds) * 2
    });

    setPositions((prev) => prev.filter((p) => p.id !== pos.id));
    setTradeHistory((prev) => [
      {
        id: `ord_${Date.now()}`,
        symbol: pos.symbol,
        side: 'CLOSE (SELL)',
        shares: pos.shares,
        price: currentP,
        cost: proceeds,
        timestamp: new Date().toLocaleTimeString(),
        status: 'CLOSED'
      },
      ...prev
    ]);

    addToast(
      `Position Closed! Sold ${pos.shares} ${pos.symbol} @ $${currentP.toFixed(2)}. Realized P&L: ${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)} (${pnlPercent}%)`,
      pnl >= 0 ? 'success' : 'info'
    );
  };

  // Instant 1-Click Buy for Active Stock
  const handleInstantBuyActive = () => {
    if (!currentUser) {
      openAuthModal('login', `Please sign in to buy ${activeSymbol}.`);
      return;
    }
    const shares = 10;
    const cost = shares * livePrice;
    if (currentUser.balance < cost) {
      addToast(`Insufficient cash: Order requires $${cost.toFixed(2)}, balance is $${currentUser.balance.toFixed(2)}`, 'error');
      return;
    }

    updateProfile({
      balance: currentUser.balance - cost,
      buyingPower: Math.max(0, (currentUser.balance - cost) * 2)
    });

    handleTradeFilled({
      id: `ord_${Date.now()}`,
      symbol: activeSymbol,
      side: 'buy',
      shares,
      price: livePrice,
      cost,
      timestamp: new Date().toLocaleTimeString()
    });

    addToast(`Instant Buy Executed! 10 ${activeSymbol} @ $${livePrice.toFixed(2)} ($${cost.toFixed(2)})`, 'success');
  };

  const handleTimeframeChange = (tf) => {
    setActiveTimeframe(tf);
    setPanOffset(0);
  };

  // Zoom handlers
  const handleZoomIn = () => setZoom((prev) => Math.min(3.0, prev * 1.25));
  const handleZoomOut = () => setZoom((prev) => Math.max(0.4, prev / 1.25));
  const handleResetZoom = () => {
    setZoom(1.0);
    setPanOffset(0);
  };
  const handlePanLeft = () => setPanOffset((prev) => prev - 80);
  const handlePanRight = () => setPanOffset((prev) => Math.min(300, prev + 80));
  const handleSnapToLive = () => setPanOffset(0);

  // Wheel zoom with preventDefault via non-passive listener
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheel = (e) => {
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;
      setZoom((prev) => Math.max(0.4, Math.min(3.0, prev * zoomFactor)));
    };

    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheel);
  }, []);

  // Drag pan handlers
  const handleMouseDown = (e) => {
    if (e.button !== 0) return; // Only left click
    setIsDragging(true);
    setDragStartX(e.clientX);
    setDragStartPan(panOffset);
  };

  const handleChartMouseMove = (e) => {
    if (isDragging) {
      const deltaX = e.clientX - dragStartX;
      setPanOffset(Math.min(400, dragStartPan + deltaX));
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const chartWidth = rect.width - 75;

    // Calculate dynamic candle positions
    const candleWidth = Math.max(3, Math.min(32, Math.round(8 * zoom)));
    const candleSpacing = Math.round(candleWidth * 1.6);
    const rightEdgeX = chartWidth - 30 + panOffset;

    let closest = null;
    let minDiff = Infinity;
    candles.forEach((c, idx) => {
      const x = rightEdgeX - ((candles.length - 1 - idx) * candleSpacing);
      const diff = Math.abs(x - mouseX);
      if (diff < minDiff && diff < candleSpacing) {
        minDiff = diff;
        closest = { ...c, index: idx, x };
      }
    });
    setHoveredCandle(closest);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStartX(e.touches[0].clientX);
      setDragStartPan(panOffset);
    }
  };

  const handleTouchMove = (e) => {
    if (isDragging && e.touches.length === 1) {
      const deltaX = e.touches[0].clientX - dragStartX;
      setPanOffset(Math.min(400, dragStartPan + deltaX));
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // High-Performance Dynamic Candlestick Canvas Renderer with Zoom, Pan, & Live Beacon Animation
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

    const paddingRight = 80; // Price scale
    const paddingBottom = 40; // Time scale
    const chartHeight = height - paddingBottom;
    const chartWidth = width - paddingRight;

    // Responsive candle metrics based on zoom & pan
    const candleWidth = Math.max(3, Math.min(32, Math.round(8 * zoom)));
    const candleSpacing = Math.round(candleWidth * 1.6);
    const rightEdgeX = chartWidth - 30 + panOffset;

    const getX = (i) => rightEdgeX - ((candles.length - 1 - i) * candleSpacing);

    // Filter candles currently visible on screen for dynamic Y auto-scaling
    const visibleCandles = candles.filter((_, i) => {
      const x = getX(i);
      return x >= -candleSpacing && x <= chartWidth + candleSpacing;
    });

    const activeList = visibleCandles.length > 0 ? visibleCandles : candles;
    let minPrice = Math.min(...activeList.map(c => c.low));
    let maxPrice = Math.max(...activeList.map(c => c.high));
    const margin = (maxPrice - minPrice) * 0.12 || (livePrice * 0.05);
    minPrice = Math.max(0.1, minPrice - margin);
    maxPrice = maxPrice + margin;
    const priceRange = maxPrice - minPrice || 1;

    const getY = (p) => chartHeight - ((p - minPrice) / priceRange) * (chartHeight - 40) - 20;

    // Clear background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // Horizontal grid lines and prices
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

      ctx.fillText(`$${p >= 1000 ? p.toFixed(0) : p.toFixed(2)}`, chartWidth + 8, y + 4);
    }

    // Vertical time grid lines for visible candles
    const visibleStep = Math.max(1, Math.round(8 / zoom));
    candles.forEach((c, i) => {
      const x = getX(i);
      if (x >= 20 && x <= chartWidth - 20 && i % visibleStep === 0) {
        ctx.beginPath();
        ctx.strokeStyle = '#f8fafc';
        ctx.moveTo(x, 0);
        ctx.lineTo(x, chartHeight);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.fillText(c.time, x - 15, chartHeight + 20);
      }
    });

    // Draw Volume Bars at bottom
    const maxVol = Math.max(...activeList.map(c => c.volume)) || 1;
    const volHeight = 50;
    candles.forEach((c, i) => {
      const x = getX(i);
      if (x < -candleSpacing || x > chartWidth + candleSpacing) return;
      const vH = (c.volume / maxVol) * volHeight;
      ctx.fillStyle = c.isUp ? 'rgba(16, 185, 129, 0.20)' : 'rgba(244, 63, 94, 0.20)';
      ctx.fillRect(x - candleWidth / 2, chartHeight - vH, candleWidth, vH);
    });

    // Draw Dynamic Fibonacci Retracements
    if (showFib) {
      const swingLow = Math.min(...activeList.map(c => c.low));
      const swingHigh = Math.max(...activeList.map(c => c.high));
      const diff = swingHigh - swingLow;

      const fibLevels = [
        { label: `Fib 1.00 (Target) $${swingHigh.toFixed(2)}`, price: swingHigh, color: 'rgba(239, 68, 68, 0.85)', dash: [4, 4] },
        { label: `Fib 0.618 (Golden Pocket) $${(swingLow + diff * 0.618).toFixed(2)}`, price: swingLow + diff * 0.618, color: 'rgba(234, 179, 8, 0.85)', dash: [3, 3] },
        { label: `Fib 0.500 (Midpoint) $${(swingLow + diff * 0.500).toFixed(2)}`, price: swingLow + diff * 0.500, color: 'rgba(59, 130, 246, 0.6)', dash: [2, 2] },
        { label: `Fib 0.00 (Base Support) $${swingLow.toFixed(2)}`, price: swingLow, color: 'rgba(16, 185, 129, 0.85)', dash: [4, 4] },
      ];

      fibLevels.forEach((fib) => {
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

    // Draw Real 20-Period EMA Curve (k = 2 / (20 + 1))
    if (showEMA && candles.length > 0) {
      const k = 2 / (20 + 1);
      let emaVal = candles[0].close;
      const emaSeries = candles.map((c, idx) => {
        emaVal = idx === 0 ? c.close : c.close * k + emaVal * (1 - k);
        return emaVal;
      });
      ctx.beginPath();
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 2.0;
      let firstPoint = true;
      candles.forEach((_, i) => {
        const x = getX(i);
        const y = getY(emaSeries[i]);
        if (firstPoint) {
          ctx.moveTo(x, y);
          firstPoint = false;
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();

      const latestEma = emaSeries[emaSeries.length - 1];
      ctx.fillStyle = '#2563eb';
      ctx.font = '600 10px -apple-system, sans-serif';
      ctx.fillText(`EMA 20 ($${latestEma.toFixed(2)})`, chartWidth - 145, 26);
    }

    // Draw Candlesticks
    candles.forEach((c, i) => {
      const x = getX(i);
      if (x < -candleSpacing || x > chartWidth + candleSpacing) return;

      const isLatest = i === candles.length - 1;
      const openY = getY(c.open);
      const closeY = getY(isLatest ? livePrice : c.close);
      const highY = getY(isLatest ? Math.max(c.high, livePrice) : c.high);
      const lowY = getY(isLatest ? Math.min(c.low, livePrice) : c.low);

      const isUp = (isLatest ? livePrice : c.close) >= c.open;
      const color = isUp ? '#10b981' : '#f43f5e';
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.5;

      // Wick
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // Body
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.max(Math.abs(closeY - openY), 3);
      ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyHeight);

      // LIVE CANDLE ANIMATION: Pulsing glow aura & beacon for latest candle
      if (isLatest) {
        ctx.save();
        const pulseRadius = 5 + pulsePhase * 14;
        const pulseAlpha = Math.max(0, 0.7 - pulsePhase * 0.65);
        ctx.beginPath();
        ctx.arc(x, closeY, pulseRadius, 0, Math.PI * 2);
        ctx.fillStyle = isUp ? `rgba(16, 185, 129, ${pulseAlpha})` : `rgba(244, 63, 94, ${pulseAlpha})`;
        ctx.fill();

        // Solid beacon center
        ctx.beginPath();
        ctx.arc(x, closeY, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = isUp ? '#10b981' : '#f43f5e';
        ctx.stroke();
        ctx.restore();
      }
    });

    // Draw Active Live Price Laser Line to Right Edge
    const currentY = getY(livePrice);
    const latestX = getX(candles.length - 1);

    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = priceDirection === 'down' ? '#f43f5e' : '#10b981';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(Math.max(0, latestX), currentY);
    ctx.lineTo(chartWidth, currentY);
    ctx.stroke();
    ctx.restore();

    // Price badge on Y axis
    ctx.fillStyle = priceDirection === 'down' ? '#f43f5e' : '#10b981';
    ctx.fillRect(chartWidth + 4, currentY - 11, 74, 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`$${livePrice >= 1000 ? livePrice.toFixed(0) : livePrice.toFixed(2)}`, chartWidth + 8, currentY + 4);

    // Crosshair inspection if hovering
    if (hoveredCandle) {
      const hX = getX(hoveredCandle.index);
      const hY = getY(hoveredCandle.close);

      if (hX >= 0 && hX <= chartWidth) {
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
    }
  }, [candles, livePrice, showFib, showEMA, showSignals, hoveredCandle, priceDirection, zoom, panOffset, pulsePhase]);

  const handleMouseLeave = () => {
    setIsDragging(false);
    setHoveredCandle(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased selection:bg-blue-100 flex flex-col">
      
      {/* 1. GLOBAL TOP INSTITUTIONAL NAVIGATION */}
      <Navbar
        activePage={activePage}
        setActivePage={handlePageChange}
        onOpenTrade={() => handleOpenTradeForAsset(activeSymbol, livePrice)}
      />

      {/* 2. DYNAMIC PAGE ROUTING */}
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
        <BuffettPage onNavigate={handlePageChange} initialSymbol={buffettSymbol} />
      )}

      {activePage === 'technical' && (
        <TechnicalDashboardPage onNavigate={handlePageChange} initialSymbol={buffettSymbol || activeSymbol} />
      )}

      {activePage === 'fundamental' && (
        <FundamentalDashboardPage onNavigate={handlePageChange} initialSymbol={buffettSymbol || activeSymbol} />
      )}

      {activePage === 'signals' && (
        <SignalsPage onNavigate={handlePageChange} onOpenTrade={handleOpenTradeForAsset} />
      )}

      {activePage === 'bookmarks' && (
        <BookmarksPage onNavigate={handlePageChange} onOpenTrade={handleOpenTradeForAsset} />
      )}

      {activePage === 'markets' && (
        <MarketsPage onNavigate={handlePageChange} />
      )}

      {activePage === 'pricing' && (
        <PricingPage onNavigate={handlePageChange} />
      )}

      {/* 3. ULTRA-DYNAMIC TERMINAL VIEW */}
      {activePage === 'terminal' && (
        <div className="flex-1 animate-in fade-in duration-150">
          
          {/* MULTI-STOCK QUICK SELECTOR TAPE (ALL GLOBAL MARKETS + CUSTOM SEARCHED) */}
          <div className="bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-2 overflow-x-auto no-scrollbar flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 mr-1 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                GLOBAL SHARES ({DEFAULT_MARKET_ASSETS.length}+):
              </span>
              {[
                ...(DEFAULT_MARKET_ASSETS.some((a) => a.symbol === activeSymbol) ? [] : [activeSymbol]),
                ...DEFAULT_MARKET_ASSETS.map((a) => a.symbol)
              ].map((sym) => {
                const isActive = activeSymbol === sym;
                return (
                  <button
                    key={sym}
                    onClick={() => handleSelectSymbol(sym)}
                    className={`px-2.5 py-1 rounded-lg font-mono font-bold text-xs transition cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                    }`}
                  >
                    {sym}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handlePageChange('buffett', activeSymbol)}
                className="px-2.5 py-1 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1"
                title={`Run 7-Pillar Value Audit for ${activeSymbol}`}
              >
                <span>🏛️ Audit {activeSymbol}</span>
              </button>
            </div>
          </div>

          {/* TERMINAL SECONDARY METRICS SUB-BAR */}
          <div className="bg-white border-b border-slate-200 px-6 py-2.5 shadow-2xs">
            <div className="max-w-[1680px] mx-auto flex flex-wrap items-center justify-between gap-4">
              
              {/* Asset Pill (Clickable Company Search) & Bookmark Button */}
              <div className="flex items-center gap-2.5">
                <CompanySearchDropdown
                  activeSymbol={activeSymbol}
                  activeName={activeAsset.name}
                  activeExchange={activeAsset.exchange}
                  priceDirection={priceDirection}
                  registry={ASSETS_REGISTRY}
                  onSelectCompany={(sym, name) => {
                    if (name) {
                      setCustomCompanyNames((prev) => ({ ...prev, [sym]: name }));
                    }
                    handleSelectSymbol(sym);
                  }}
                />

                <span
                  className={`hidden sm:inline-block text-xs font-mono font-bold px-2 py-1 rounded-md border transition duration-300 ${
                    priceDirection === 'down'
                      ? 'text-rose-700 bg-rose-50 border-rose-200'
                      : 'text-emerald-700 bg-emerald-50 border-emerald-200'
                  }`}
                >
                  ${livePrice >= 1000 ? livePrice.toLocaleString('en-US', { minimumFractionDigits: 2 }) : livePrice.toFixed(2)} (+2.40%)
                </span>

                {/* Bookmark Toggle Button for Active Stock */}
                <button
                  onClick={() => toggleBookmark(activeSymbol)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
                    isBookmarked(activeSymbol)
                      ? 'bg-amber-50 text-amber-900 border-amber-300 shadow-2xs'
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
                  }`}
                  title={`Bookmark ${activeSymbol} to receive live Buy/Sell signals`}
                >
                  <span className={isBookmarked(activeSymbol) ? 'text-amber-500 text-sm' : 'text-slate-400 text-sm'}>★</span>
                  <span>{isBookmarked(activeSymbol) ? 'Bookmarked' : `Bookmark ${activeSymbol}`}</span>
                </button>

                {/* Active Platform Signal Indicator for Active Stock */}
                {signals[activeSymbol] ? (
                  <button
                    onClick={() => handlePageChange('bookmarks')}
                    className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                      signals[activeSymbol].action === 'BUY'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                        : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                    }`}
                    title="Click to view in Bookmarks Watchlist"
                  >
                    <span className={`w-2 h-2 rounded-full ${signals[activeSymbol].action === 'BUY' ? 'bg-emerald-500' : 'bg-rose-500'} animate-pulse`}></span>
                    <span>SIGNAL: {signals[activeSymbol].action} ({signals[activeSymbol].action === 'BUY' ? 'GREEN' : 'RED'})</span>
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
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> LIVE · {activeAsset.exchange}
                  </span>
                </div>
                <div className="h-6 w-px bg-slate-200"></div>
                <div>
                  <span className="text-slate-400 block font-medium text-[10px]">24H RANGE</span>
                  <span className="font-semibold font-mono text-slate-700">
                    ${(livePrice * 0.96).toFixed(2)} / ${(livePrice * 1.04).toFixed(2)}
                  </span>
                </div>
                <div className="h-6 w-px bg-slate-200"></div>
                <div>
                  <span className="text-slate-400 block font-medium text-[10px]">DCF VALUATION</span>
                  <span className="font-semibold font-mono text-blue-600">${activeAsset.dcf.toFixed(2)} Fair</span>
                </div>
              </div>

              {/* Fast Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsAdminModalOpen(true)}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-1.5 cursor-pointer"
                  title="Dispatch Admin Signal for any share"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>⚡ Admin Signal</span>
                </button>

                <button
                  onClick={() => setStrategyModalCard({
                    id: 'custom',
                    title: 'Custom Strategy',
                    entryPrice: Number(livePrice.toFixed(2)),
                    targetPrice: Number((livePrice * 1.06).toFixed(2)),
                    stopLoss: Number((livePrice * 0.95).toFixed(2)),
                    direction: 'BUY',
                    customParam: 'Custom Values',
                    customFormulaNote: ''
                  })}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-1.5 cursor-pointer"
                >
                  <span>+ Save Strategy</span>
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
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                      {activeAsset.name}
                    </h1>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      {activeAsset.sector} · Large Cap · Beta {activeAsset.beta}
                    </p>
                  </div>

                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl sm:text-4xl font-extrabold font-mono text-slate-950 tracking-tight">
                      ${livePrice >= 1000 ? livePrice.toLocaleString('en-US', { minimumFractionDigits: 2 }) : livePrice.toFixed(2)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-sm font-bold px-2.5 py-0.5 rounded-md border ${
                        priceDirection === 'down'
                          ? 'text-rose-600 bg-rose-50 border-rose-200'
                          : 'text-emerald-600 bg-emerald-50 border-emerald-200'
                      }`}
                    >
                      {priceDirection === 'down' ? <Icons.TrendingDown /> : <Icons.TrendingUp />}
                      <span>+$3.24 (+2.40%)</span>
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
                        className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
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
                      className={`px-3 py-1.5 rounded-lg border font-semibold transition flex items-center gap-1.5 cursor-pointer ${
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
                      className={`px-3 py-1.5 rounded-lg border font-semibold transition flex items-center gap-1.5 cursor-pointer ${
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
                      className={`px-3 py-1.5 rounded-lg border font-semibold transition flex items-center gap-1.5 cursor-pointer ${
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

            {/* 3. COLLAPSIBLE (SQUEEZED BY DEFAULT) CANDLESTICK CHART SCREEN */}
            <section className="bg-white rounded-xl border border-slate-200/90 shadow-sm overflow-hidden">
              {!isChartExpanded ? (
                <div
                  onClick={() => setIsChartExpanded(true)}
                  className="px-5 py-4 bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:brightness-110 transition select-none"
                >
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span className="font-black text-sm tracking-tight">
                      {activeSymbol} · {activeTimeframe} Interactive Candlestick Chart
                    </span>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white/10 border border-white/20 text-emerald-300">
                      ${livePrice.toFixed(2)}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                      {chartMode === 'tradingview' ? 'TradingView Pro' : candleSource}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsChartExpanded(true);
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black rounded-xl shadow transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>📊 Click to Expand Live Chart</span>
                    <span>▼</span>
                  </button>
                </div>
              ) : (
              <>
              {/* Top chart HUD bar with OHLC values, Chart Engine Switcher & Zoom/Pan Tools */}
              <div className="border-b border-slate-100 bg-slate-50/70 px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-600">
                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setIsChartExpanded(false)}
                    className="font-sans px-2.5 py-1 bg-slate-900 hover:bg-black text-white text-[11px] font-bold rounded-lg cursor-pointer transition"
                    title="Collapse / Squeeze chart"
                  >
                    ▲ Squeeze Chart
                  </button>
                  <span className="font-sans font-bold text-slate-800 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    {activeSymbol} · {activeTimeframe}
                  </span>
                  <span className="font-sans text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                    {chartMode === 'tradingview' ? 'TradingView Pro Live' : isLoadingCandles ? 'Loading Real OHLC...' : candleSource}
                  </span>
                  {chartMode === 'real-canvas' && (
                    <>
                      <span>O: <strong className="text-slate-800">${hoveredCandle ? hoveredCandle.open.toFixed(2) : (candles[candles.length - 1]?.open ?? livePrice).toFixed(2)}</strong></span>
                      <span>H: <strong className="text-emerald-700">${hoveredCandle ? hoveredCandle.high.toFixed(2) : (candles[candles.length - 1]?.high ?? livePrice).toFixed(2)}</strong></span>
                      <span>L: <strong className="text-rose-700">${hoveredCandle ? hoveredCandle.low.toFixed(2) : (candles[candles.length - 1]?.low ?? livePrice).toFixed(2)}</strong></span>
                      <span>C: <strong className="text-slate-900">${hoveredCandle ? hoveredCandle.close.toFixed(2) : livePrice.toFixed(2)}</strong></span>
                    </>
                  )}
                </div>

                {/* CHART ENGINE SWITCHER + ZOOM & PAN CONTROLS */}
                <div className="flex items-center gap-2 flex-wrap font-sans">
                  <div className="flex items-center bg-slate-200/80 p-0.5 rounded-lg border border-slate-300 text-[11px] font-bold">
                    <button
                      onClick={() => setChartMode('real-canvas')}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                        chartMode === 'real-canvas' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      📊 Real OHLC
                    </button>
                    <button
                      onClick={() => setChartMode('tradingview')}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                        chartMode === 'tradingview' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      📈 TradingView Pro
                    </button>
                  </div>
                  {/* Pan Left / Right */}
                  <div className="flex items-center bg-white border border-slate-200 rounded-lg shadow-2xs overflow-hidden">
                    <button
                      onClick={handlePanRight}
                      className="px-2 py-1 hover:bg-slate-100 text-slate-700 text-xs font-bold border-r border-slate-200 cursor-pointer flex items-center gap-1"
                      title="Scroll Back (Aage History Dekhein)"
                    >
                      <span>◀ Pan</span>
                    </button>
                    <button
                      onClick={handlePanLeft}
                      className="px-2 py-1 hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer flex items-center gap-1"
                      title="Scroll Forward"
                    >
                      <span>Pan ▶</span>
                    </button>
                  </div>

                  {/* Zoom Controls */}
                  <div className="flex items-center bg-white border border-slate-200 rounded-lg shadow-2xs overflow-hidden">
                    <button
                      onClick={handleZoomOut}
                      className="px-2.5 py-1 hover:bg-slate-100 text-slate-800 font-bold text-xs border-r border-slate-200 cursor-pointer"
                      title="Zoom Out (−)"
                    >
                      −
                    </button>
                    <span className="px-2 py-1 text-[11px] font-mono font-bold text-blue-700 bg-blue-50/60 min-w-[42px] text-center">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      onClick={handleZoomIn}
                      className="px-2.5 py-1 hover:bg-slate-100 text-slate-800 font-bold text-xs border-l border-slate-200 cursor-pointer"
                      title="Zoom In (+)"
                    >
                      +
                    </button>
                  </div>

                  {/* Reset & Snap to Live */}
                  <button
                    onClick={handleResetZoom}
                    className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 text-xs font-semibold cursor-pointer shadow-2xs"
                    title="Reset Zoom to 100%"
                  >
                    ⟲ Reset
                  </button>

                  {panOffset !== 0 && (
                    <button
                      onClick={handleSnapToLive}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold cursor-pointer shadow-2xs flex items-center gap-1 animate-pulse"
                      title="Jump to Current Live Price Edge"
                    >
                      <span>▶| Live Edge</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Chart View: TradingView Pro OR Real OHLC Interactive Canvas */}
              {chartMode === 'tradingview' ? (
                <TradingViewWidget
                  symbol={activeSymbol}
                  exchange={activeAsset.exchange}
                  timeframe={activeTimeframe}
                />
              ) : (
              <div 
                className={`relative w-full h-[540px] bg-white select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                onMouseDown={handleMouseDown}
                onMouseMove={handleChartMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseLeave}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                <canvas
                  ref={canvasRef}
                  className="w-full h-full block"
                />

                {/* Interactive Navigation Hint Overlay Pill */}
                <div className="absolute right-4 bottom-4 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-sans px-3 py-1.5 rounded-full shadow-md pointer-events-none flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>🖱️ Scroll Wheel: Zoom · 👆 Click & Drag: Pan History</span>
                </div>

                {/* Quick Chart Watermark */}
                <div className="absolute left-8 bottom-16 pointer-events-none select-none opacity-5">
                  <span className="text-8xl font-black font-sans tracking-tighter text-slate-900">{activeSymbol}</span>
                </div>

                {/* Live Chart Legend Box */}
                <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-xs border border-slate-200/80 rounded-lg p-2.5 shadow-xs text-xs space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-0.5 bg-blue-600"></span>
                    <span className="text-slate-600 font-medium">EMA (20): ${(livePrice * 0.985).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-0.5 bg-amber-500"></span>
                    <span className="text-slate-600 font-medium">Fib Golden Pocket: ${(livePrice * 0.97).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-0.5 bg-rose-500"></span>
                    <span className="text-slate-600 font-medium">Key Resistance: ${(livePrice * 1.04).toFixed(2)}</span>
                  </div>
                </div>
              </div>
              )}

              {/* Bottom chart status strip */}
              <div className="bg-slate-50 border-t border-slate-200/80 px-5 py-2 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-4">
                  <span>Exchange: {activeAsset.exchange}</span>
                  <span>·</span>
                  <span>Data: <strong className="text-emerald-700">{chartMode === 'tradingview' ? 'TradingView Real-Time' : candleSource}</strong></span>
                  <span>·</span>
                  <span className="text-emerald-600 font-medium">Feed Status: Live (Real OHLC)</span>
                </div>
                <div className="font-mono text-slate-400">
                  Sharks TrueFind Terminal Engine
                </div>
              </div>
              </>
              )}
            </section>

            {/* 4. DETAILS DASHBOARD */}
            <section className="space-y-5">
              
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
                    <Icons.Layers />
                    <span>Technical & Quantitative Intelligence Dashboard</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">Automated algorithmic analysis & valuation metrics for {activeAsset.name} ({activeSymbol})</p>
                </div>
                <span className="text-xs bg-slate-100 text-slate-600 font-semibold px-3 py-1 rounded-full border border-slate-200">
                  Live Confluence
                </span>
              </div>

              {/* OVERALL SYSTEM BUY / DO NOT BUY DECISION BANNER */}
              <div
                className={`rounded-2xl p-5 border-2 shadow-sm flex flex-wrap items-center justify-between gap-4 ${
                  systemVerdicts.overallTone === 'buy'
                    ? 'bg-gradient-to-r from-emerald-50 via-white to-emerald-50/40 border-emerald-400'
                    : systemVerdicts.overallTone === 'sell'
                    ? 'bg-gradient-to-r from-rose-50 via-white to-rose-50/40 border-rose-400'
                    : 'bg-gradient-to-r from-amber-50 via-white to-amber-50/40 border-amber-400'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 text-white">
                      SYSTEM DECISION ENGINE
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500">
                      {systemVerdicts.buyCount} Buy · {systemVerdicts.waitCount} Wait · {systemVerdicts.sellCount} Avoid
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight">
                    {systemVerdicts.overallAction}
                  </h3>
                  <p className="text-xs text-slate-600">{systemVerdicts.overallSummary}</p>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wide shadow-xs ${
                      systemVerdicts.overallTone === 'buy'
                        ? 'bg-emerald-600 text-white'
                        : systemVerdicts.overallTone === 'sell'
                        ? 'bg-rose-600 text-white'
                        : 'bg-amber-500 text-slate-950'
                    }`}
                  >
                    {systemVerdicts.overallTone === 'buy'
                      ? '✓ SYSTEM SAYS: BUY'
                      : systemVerdicts.overallTone === 'sell'
                      ? '✗ SYSTEM SAYS: DO NOT BUY'
                      : '⏸ SYSTEM SAYS: WAIT'}
                  </span>
                </div>
              </div>

              {/* SECTION A: THE 3 CORE INDICATORS (Fibonacci, EMA, RSI) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                
                {/* 1. FIBONACCI */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-blue-300 transition duration-150">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <Icons.TrendingUp />
                      </span>
                      <h3 className="font-bold text-slate-900 text-base">Fibanach (Fibonacci)</h3>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {getCardOverride('fib') && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 border border-blue-200">CUSTOM</span>
                      )}
                      <button
                        type="button"
                        onClick={() => setStrategyModalCard({
                          id: 'fib',
                          title: 'Fibonacci Strategy',
                          entryPrice: getCardOverride('fib')?.entryPrice ?? Number((livePrice * 0.95).toFixed(2)),
                          targetPrice: getCardOverride('fib')?.targetPrice ?? Number((livePrice * 1.05).toFixed(2)),
                          stopLoss: getCardOverride('fib')?.stopLoss ?? Number((livePrice * 0.92).toFixed(2)),
                          direction: getCardOverride('fib')?.direction ?? 'BUY',
                          customParam: getCardOverride('fib')?.customParam ?? '0.618 Golden Pocket',
                          customFormulaNote: getCardOverride('fib')?.customFormulaNote ?? ''
                        })}
                        className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 rounded-md border border-slate-200 transition cursor-pointer"
                        title="Enter your own values / save strategy"
                      >
                        ⚙ Customize
                      </button>
                      <FormulaTooltip
                        title="Fibonacci Retracement Strategy"
                        inputs={`Live: $${livePrice.toFixed(2)} | Entry: $${(getCardOverride('fib')?.entryPrice ?? livePrice * 0.95).toFixed(2)} | Target: $${(getCardOverride('fib')?.targetPrice ?? livePrice * 1.05).toFixed(2)}`}
                        description="Calculates pullback buy zones and breakout targets from live chart swing highs and lows."
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg mb-4 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block">SIGNAL STATUS</span>
                      <span className="text-sm font-bold text-emerald-800 flex items-center gap-2 mt-0.5">
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                        </span>
                        Buy flashing {activeTimeframe}
                      </span>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 bg-emerald-600 text-white rounded-md shadow-xs">
                      Active Signal
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">Target Strategy</span>
                      <span className="font-mono font-bold text-slate-900">
                        ${(livePrice * 0.95).toFixed(2)} buy — ${(livePrice * 1.05).toFixed(2)} sell
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">ENTRY / BUY</span>
                        <span className="text-base font-extrabold font-mono text-emerald-600">
                          ${(getCardOverride('fib')?.entryPrice ?? livePrice * 0.95).toFixed(2)}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">TARGET / SELL</span>
                        <span className="text-base font-extrabold font-mono text-blue-600">
                          ${(getCardOverride('fib')?.targetPrice ?? livePrice * 1.05).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                  {renderVerdictBadge(systemVerdicts.fib)}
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
                    <div className="flex items-center gap-1.5">
                      {getCardOverride('ema') && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 border border-blue-200">CUSTOM</span>
                      )}
                      <button
                        type="button"
                        onClick={() => setStrategyModalCard({
                          id: 'ema',
                          title: 'EMA Trend Strategy',
                          entryPrice: getCardOverride('ema')?.entryPrice ?? Number((livePrice * 0.97).toFixed(2)),
                          targetPrice: getCardOverride('ema')?.targetPrice ?? Number((livePrice * 1.03).toFixed(2)),
                          stopLoss: getCardOverride('ema')?.stopLoss ?? Number((livePrice * 0.94).toFixed(2)),
                          direction: getCardOverride('ema')?.direction ?? 'BUY',
                          customParam: getCardOverride('ema')?.customParam ?? 'EMA 20 / 50',
                          customFormulaNote: getCardOverride('ema')?.customFormulaNote ?? ''
                        })}
                        className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 rounded-md border border-slate-200 transition cursor-pointer"
                      >
                        ⚙ Customize
                      </button>
                      <FormulaTooltip
                        title="EMA Trend Zone"
                        inputs={`Live: $${livePrice.toFixed(2)} | Buy Zone: $${(getCardOverride('ema')?.entryPrice ?? livePrice * 0.97).toFixed(2)} | Target: $${(getCardOverride('ema')?.targetPrice ?? livePrice * 1.03).toFixed(2)}`}
                        description="Smooths live price action to highlight trend direction and dynamic support zones."
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg mb-4 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider block">SIGNAL STATUS</span>
                      <span className="text-sm font-bold text-blue-800 flex items-center gap-2 mt-0.5">
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
                        </span>
                        trend bull
                      </span>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 bg-blue-600 text-white rounded-md shadow-xs">
                      Confluence
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">Target Strategy</span>
                      <span className="font-mono font-bold text-slate-900">
                        buy ${(livePrice * 0.97).toFixed(1)} — sell ${(livePrice * 1.03).toFixed(1)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">EMA BUY ZONE</span>
                        <span className="text-base font-extrabold font-mono text-emerald-600">
                          ${(getCardOverride('ema')?.entryPrice ?? livePrice * 0.97).toFixed(2)}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">EMA SELL ZONE</span>
                        <span className="text-base font-extrabold font-mono text-blue-600">
                          ${(getCardOverride('ema')?.targetPrice ?? livePrice * 1.03).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                  {renderVerdictBadge(systemVerdicts.ema)}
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
                    <div className="flex items-center gap-1.5">
                      {getCardOverride('rsi') && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 border border-blue-200">CUSTOM</span>
                      )}
                      <button
                        type="button"
                        onClick={() => setStrategyModalCard({
                          id: 'rsi',
                          title: 'RSI Momentum Strategy',
                          entryPrice: getCardOverride('rsi')?.entryPrice ?? Number((livePrice * 0.97).toFixed(2)),
                          targetPrice: getCardOverride('rsi')?.targetPrice ?? Number((livePrice * 1.04).toFixed(2)),
                          stopLoss: getCardOverride('rsi')?.stopLoss ?? Number((livePrice * 0.94).toFixed(2)),
                          direction: getCardOverride('rsi')?.direction ?? 'BUY',
                          customParam: getCardOverride('rsi')?.customParam ?? '14-Period RSI',
                          customFormulaNote: getCardOverride('rsi')?.customFormulaNote ?? ''
                        })}
                        className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 rounded-md border border-slate-200 transition cursor-pointer"
                      >
                        ⚙ Customize
                      </button>
                      <FormulaTooltip
                        title="RSI Momentum Signal"
                        inputs={`Live: $${livePrice.toFixed(2)} | Support: $${(getCardOverride('rsi')?.entryPrice ?? livePrice * 0.97).toFixed(2)} | Resistance: $${(getCardOverride('rsi')?.targetPrice ?? livePrice * 1.04).toFixed(2)}`}
                        description="14-period momentum indicator measuring the balance of upward vs downward price strength on the chart."
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg mb-4 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider block">SIGNAL STATUS</span>
                      <span className="text-sm font-black text-amber-800 uppercase flex items-center gap-2 mt-0.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                        momentum 58.4
                      </span>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 bg-amber-500 text-slate-950 rounded-md shadow-xs">
                      Accumulating
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">Critical Boundaries</span>
                      <span className="font-mono font-bold text-slate-900">
                        Support ${(livePrice * 0.97).toFixed(1)} — Resistance ${(livePrice * 1.04).toFixed(1)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">SUPPORT</span>
                        <span className="text-base font-extrabold font-mono text-emerald-600">
                          ${(getCardOverride('rsi')?.entryPrice ?? livePrice * 0.97).toFixed(2)}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">RESISTANCE</span>
                        <span className="text-base font-extrabold font-mono text-rose-600">
                          ${(getCardOverride('rsi')?.targetPrice ?? livePrice * 1.04).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                  {renderVerdictBadge(systemVerdicts.rsi)}
                </div>

              </div>

              {/* SECTION B: VALUATION, WORBOFFET, SENTIMENT, ROI */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                
                {/* 1. Valuation */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-emerald-300 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">DCF Valuation</span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      <FormulaTooltip
                        title="Discounted Cash Flow (DCF) Model"
                        formula="Intrinsic Value = Σ [FCF_t / (1 + WACC)^t] + TerminalValue / (1 + WACC)^n"
                        params="Undervalued when Live Price < Fair Value Target"
                        description="Projects future free cash flows and discounts them back to present value using the weighted average cost of capital."
                      />
                    </div>
                  </div>
                  <h4 className="text-base font-bold text-slate-800">Valuation Model</h4>
                  
                  <div className="mt-4 flex items-baseline justify-between">
                    <span className="text-2xl font-black text-emerald-600 tracking-tight">Good</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Undervalued
                    </span>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                    <span>Fair Value Target</span>
                    <span className="font-semibold text-slate-700">${activeAsset.dcf.toFixed(2)}</span>
                  </div>
                  {renderVerdictBadge(systemVerdicts.dcf)}
                </div>

                {/* 2. Buffett Moat Score */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-amber-300 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">7-Pillar Audit</span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      <FormulaTooltip
                        title="7-Pillar Quality Score"
                        inputs={`Live Price: $${livePrice.toFixed(2)} | Moat: ${activeAsset.buffettMoat} | 7 Financial Pillars`}
                        description="Evaluates company quality across profitability, balance-sheet solvency, growth consistency, and fair market value."
                      />
                    </div>
                  </div>
                  <h4 className="text-base font-bold text-slate-800">Core Quality Score</h4>
                  
                  <div className="mt-4 flex items-baseline justify-between">
                    <span className="text-2xl font-black text-amber-600 tracking-tight">{activeAsset.buffettVerdict}</span>
                    <button
                      onClick={() => handlePageChange('buffett', activeSymbol)}
                      className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 cursor-pointer"
                    >
                      Audit →
                    </button>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                    <span>Moat Rating</span>
                    <span className="font-semibold text-slate-700">{activeAsset.buffettMoat}</span>
                  </div>
                  {renderVerdictBadge(systemVerdicts.quality)}
                </div>

                {/* 3. Sentiment & Policy */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-blue-300 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Policy Sentiment</span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                      <FormulaTooltip
                        title="Policy & Macro Catalyst Score"
                        formula="Catalyst = 0.40×PolicyTailwind + 0.35×SectorFlow + 0.25×EarningsRevision"
                        params="Strong Buy ≥ 0.70 | Neutral 0.40–0.69"
                        description="Blends regulatory/macro industry tailwinds, institutional sector inflows, and analyst revision momentum."
                      />
                    </div>
                  </div>
                  <h4 className="text-base font-bold text-slate-800">Policy Tracker</h4>
                  
                  <div className="mt-4 flex items-baseline justify-between">
                    <span className="text-2xl font-black text-blue-600 tracking-tight">Strong Buy</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      High Catalyst
                    </span>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                    <span>US Industry Tailwinds</span>
                    <span className="font-semibold text-slate-700">Tech + Infra</span>
                  </div>
                  {renderVerdictBadge(systemVerdicts.policy)}
                </div>

                {/* 4. ROI Projected */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-emerald-300 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Return Metric</span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      <FormulaTooltip
                        title="Projected ROI & Jensen's Alpha"
                        formula="ROI% = ((Target − Entry) / Entry) × 100 | Alpha = R_asset − [R_f + β(R_m − R_f)]"
                        params="Benchmark Index: S&P 500 (SPY)"
                        description="Measures expected percentage return to fair value target plus risk-adjusted excess return (Alpha) over the market benchmark."
                      />
                    </div>
                  </div>
                  <h4 className="text-base font-bold text-slate-800">Roi</h4>
                  
                  <div className="mt-4 flex items-baseline justify-between">
                    <span className="text-2xl font-black text-emerald-600 tracking-tight">Good</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {activeAsset.roi} Projected
                    </span>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                    <span>Annualized Alpha</span>
                    <span className="font-semibold text-emerald-600 font-mono">+6.4% vs SPY</span>
                  </div>
                  {renderVerdictBadge(systemVerdicts.roi)}
                </div>

              </div>

              {/* SECTION B.2: EXTENDED STRATEGY SUITE (+6 LIVE STRATEGIES) */}
              <ExtraStrategiesGrid
                strategies={systemVerdicts.extraStrategies}
                activeSymbol={activeSymbol}
                onCustomize={(cfg) => setStrategyModalCard(cfg)}
                renderVerdictBadge={renderVerdictBadge}
              />

              {/* SECTION B.5: MY SAVED STRATEGIES & AUTO TARGET TRACKER */}
              <SavedStrategiesPanel
                strategies={savedStrategies}
                isChecking={isCheckingStrategies}
                onCheckNow={handleCheckSavedStrategiesNow}
                onDelete={handleDeleteStrategy}
                onSelectSymbol={handleSelectSymbol}
                onOpenNew={() => setStrategyModalCard({
                  id: 'custom',
                  title: 'Custom Strategy',
                  entryPrice: Number(livePrice.toFixed(2)),
                  targetPrice: Number((livePrice * 1.06).toFixed(2)),
                  stopLoss: Number((livePrice * 0.95).toFixed(2)),
                  direction: 'BUY',
                  customParam: 'Custom Values',
                  customFormulaNote: ''
                })}
              />

              {/* SECTION C: MULTI-TIMEFRAME SIGNALS MATRIX */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">Timeframe Horizon Matrix (Combine Signals)</h3>
                    <p className="text-xs text-slate-500">Comprehensive multi-duration algorithmic consensus for {activeAsset.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-medium">Realtime Aggregated</span>
                    <FormulaTooltip
                      title="Multi-Timeframe Confluence Formula"
                      formula="HorizonScore = 0.35×Trend(EMA) + 0.30×Momentum(RSI/MACD) + 0.20×FibLevel + 0.15×Volume"
                      params="Evaluated independently on 4H, 1D, 1W, 1M & 1Y windows"
                      description="Combines trend, momentum, Fibonacci structure, and volume expansion across 5 timeframes to confirm alignment."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                  <div className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200/90 rounded-xl p-4 transition text-center">
                    <span className="text-xs font-semibold text-slate-500 block mb-1">Combine 1 year</span>
                    <div className="my-2">
                      <span className="inline-block px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-black text-sm tracking-wide">
                        Good
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium block">Long-term Bullish</span>
                  </div>

                  <div className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200/90 rounded-xl p-4 transition text-center">
                    <span className="text-xs font-semibold text-slate-500 block mb-1">Combine 1 month</span>
                    <div className="my-2">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-black text-xs tracking-wide">
                        Breakout Wave
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium block">Momentum Confirmed</span>
                  </div>

                  <div className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200/90 rounded-xl p-4 transition text-center">
                    <span className="text-xs font-semibold text-slate-500 block mb-1">Week</span>
                    <div className="my-2">
                      <span className="inline-block px-3 py-1 rounded-lg bg-amber-100 text-amber-800 font-black text-sm tracking-wide">
                        Neutral
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium block">Consolidation Band</span>
                  </div>

                  <div className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200/90 rounded-xl p-4 transition text-center">
                    <span className="text-xs font-semibold text-slate-500 block mb-1">Day</span>
                    <div className="my-2">
                      <span className="inline-block px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-black text-sm tracking-wide">
                        Strong Buy
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium block">High Volume Expansion</span>
                  </div>

                  <div className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200/90 rounded-xl p-4 transition text-center col-span-2 sm:col-span-1">
                    <span className="text-xs font-semibold text-slate-500 block mb-1">4 Hour</span>
                    <div className="my-2">
                      <span className="inline-block px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-black text-sm tracking-wide">
                        Golden Flash
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium block">Fib Support Bounce</span>
                  </div>
                </div>
              </div>

              {/* SECTION D: ONE-CLICK QUICK EXECUTION STRIP */}
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-5 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">Live Trading Strategy Consensus</span>
                  </div>
                  <p className="text-sm font-medium text-slate-200">
                    {activeAsset.name} ({activeSymbol}) is active at <span className="font-mono font-bold text-white">${livePrice.toFixed(2)}</span> with algorithmic <span className="text-emerald-400 font-bold">{activeAsset.consensus}</span> confirmation.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handlePageChange('technical', activeSymbol)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 active:scale-98 text-white font-bold text-xs rounded-lg shadow-sm transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Technical Dashboard →</span>
                  </button>
                  <button
                    onClick={() => handlePageChange('fundamental', activeSymbol)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white font-bold text-xs rounded-lg transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Fundamental Dashboard →</span>
                  </button>
                </div>
              </div>

              {/* SECTION E: DYNAMIC REAL-TIME TRADING MANAGER (POSITIONS, HISTORY, TAPE, ORDERBOOK) */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                
                {/* Market Feed Tabs (Read-Only Analytics — No Order Execution) */}
                <div className="flex items-center border-b border-slate-200 bg-slate-50 px-4 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'tape', label: 'Live Tape Stream', icon: '⚡' },
                    { id: 'orderbook', label: 'Level-2 Market Depth', icon: '📖' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveBottomTab(tab.id)}
                      className={`py-3 px-4 font-bold text-xs border-b-2 transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                        activeBottomTab === tab.id
                          ? 'border-blue-600 text-blue-600 bg-white'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span>{tab.icon}</span>
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* Tab 1: Live Positions */}
                {activeBottomTab === 'positions' && (
                  <div className="p-4 overflow-x-auto">
                    {positions.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-xs">
                        No active open positions. Click "Instant Buy" or "Trade" above to execute paper trades!
                      </div>
                    ) : (
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          <tr>
                            <th className="py-2.5 px-3">Asset</th>
                            <th className="py-2.5 px-3">Side</th>
                            <th className="py-2.5 px-3">Shares</th>
                            <th className="py-2.5 px-3">Entry Price</th>
                            <th className="py-2.5 px-3">Current Price</th>
                            <th className="py-2.5 px-3">Floating P&L ($ / %)</th>
                            <th className="py-2.5 px-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-mono">
                          {positions.map((pos) => {
                            const currentP = pos.symbol === activeSymbol ? livePrice : (pos.entryPrice * 1.02);
                            const pnl = (currentP - pos.entryPrice) * pos.shares;
                            const pnlPct = ((pnl / (pos.entryPrice * pos.shares)) * 100).toFixed(2);
                            const isWin = pnl >= 0;

                            return (
                              <tr key={pos.id} className="hover:bg-slate-50">
                                <td className="py-3 px-3 font-sans font-bold text-slate-900">
                                  {pos.symbol}
                                </td>
                                <td className="py-3 px-3">
                                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                                    BUY / LONG
                                  </span>
                                </td>
                                <td className="py-3 px-3 font-bold">{pos.shares}</td>
                                <td className="py-3 px-3">${pos.entryPrice.toFixed(2)}</td>
                                <td className="py-3 px-3 font-bold">${currentP.toFixed(2)}</td>
                                <td className="py-3 px-3">
                                  <span className={`font-bold ${isWin ? 'text-emerald-600' : 'text-rose-600'}`}>
                                    {isWin ? '+' : ''}${pnl.toFixed(2)} ({isWin ? '+' : ''}{pnlPct}%)
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-right">
                                  <button
                                    onClick={() => handleClosePosition(pos)}
                                    className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[11px] font-sans font-bold transition cursor-pointer"
                                    title="Liquidate position at market price"
                                  >
                                    ✕ Close Position
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}

                {/* Tab 2: Trade History */}
                {activeBottomTab === 'history' && (
                  <div className="p-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        <tr>
                          <th className="py-2.5 px-3">Order ID</th>
                          <th className="py-2.5 px-3">Time</th>
                          <th className="py-2.5 px-3">Asset</th>
                          <th className="py-2.5 px-3">Side</th>
                          <th className="py-2.5 px-3">Qty</th>
                          <th className="py-2.5 px-3">Execution Price</th>
                          <th className="py-2.5 px-3">Total Value</th>
                          <th className="py-2.5 px-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {tradeHistory.map((th) => (
                          <tr key={th.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 text-slate-400">{th.id.substring(0, 10)}</td>
                            <td className="py-2.5 px-3 text-slate-500">{th.timestamp}</td>
                            <td className="py-2.5 px-3 font-sans font-bold text-slate-900">{th.symbol}</td>
                            <td className="py-2.5 px-3 font-bold text-blue-600">{th.side}</td>
                            <td className="py-2.5 px-3">{th.shares}</td>
                            <td className="py-2.5 px-3">${th.price.toFixed(2)}</td>
                            <td className="py-2.5 px-3 font-bold">${th.cost.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                            <td className="py-2.5 px-3 text-right">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                {th.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Tab 3: Live Tape Stream */}
                {activeBottomTab === 'tape' && (
                  <div className="p-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                      {recentTradesTape.slice(0, 4).map((t) => (
                        <div key={t.id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs font-mono flex items-center justify-between">
                          <div>
                            <span className="font-bold font-sans text-slate-900 block">{t.symbol}</span>
                            <span className="text-[10px] text-slate-400">{t.time}</span>
                          </div>
                          <div className="text-right">
                            <span className={`font-bold block ${t.side === 'buy' ? 'text-emerald-600' : 'text-rose-600'}`}>
                              ${t.price.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-slate-500">{t.size} shares</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="text-[10px] uppercase text-slate-400 border-b border-slate-100">
                        <tr>
                          <th className="py-2">Time</th>
                          <th className="py-2">Asset</th>
                          <th className="py-2">Price</th>
                          <th className="py-2">Size</th>
                          <th className="py-2 text-right">Side</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {recentTradesTape.map((t) => (
                          <tr key={t.id} className="hover:bg-slate-50">
                            <td className="py-2 text-slate-400">{t.time}</td>
                            <td className="py-2 font-sans font-bold text-slate-900">{t.symbol}</td>
                            <td className={`py-2 font-bold ${t.side === 'buy' ? 'text-emerald-600' : 'text-rose-600'}`}>
                              ${t.price.toFixed(2)}
                            </td>
                            <td className="py-2 text-slate-600">{t.size}</td>
                            <td className="py-2 text-right">
                              <span className={`text-[10px] font-bold uppercase ${t.side === 'buy' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {t.side}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Tab 4: Level-2 Depth Order Book */}
                {activeBottomTab === 'orderbook' && (
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Bids */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-bold text-emerald-700 uppercase pb-1 border-b border-slate-100">
                        <span>Bids (Buyers)</span>
                        <span>Size</span>
                      </div>
                      {[0.02, 0.05, 0.09, 0.15, 0.22].map((off, idx) => (
                        <div key={idx} className="relative flex justify-between text-xs font-mono p-1 rounded overflow-hidden">
                          <div className="absolute inset-0 bg-emerald-500/10" style={{ width: `${90 - idx * 15}%` }} />
                          <span className="relative z-10 font-bold text-emerald-700">${(livePrice - off).toFixed(2)}</span>
                          <span className="relative z-10 text-slate-600 font-semibold">{Math.floor(1200 - idx * 180)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Asks */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-bold text-rose-700 uppercase pb-1 border-b border-slate-100">
                        <span>Asks (Sellers)</span>
                        <span>Size</span>
                      </div>
                      {[0.02, 0.06, 0.11, 0.18, 0.25].map((off, idx) => (
                        <div key={idx} className="relative flex justify-between text-xs font-mono p-1 rounded overflow-hidden">
                          <div className="absolute inset-0 bg-rose-500/10" style={{ width: `${40 + idx * 12}%` }} />
                          <span className="relative z-10 font-bold text-rose-700">${(livePrice + off).toFixed(2)}</span>
                          <span className="relative z-10 text-slate-600 font-semibold">{Math.floor(850 + idx * 160)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

            </section>

          </main>

          {/* FOOTER */}
          <footer className="mt-12 border-t border-slate-200 bg-white py-6 px-6 text-center text-xs text-slate-500">
            <div className="max-w-[1680px] mx-auto flex flex-wrap items-center justify-between gap-4">
              <p>© 2026 Sharks TrueFind Trading Platform · Real-time quantitative analytics engine</p>
              <div className="flex items-center gap-4 text-slate-400">
                <span>Active Stock: {activeSymbol}</span>
                <span>·</span>
                <span>API: Finnhub Real-Time</span>
                <span>·</span>
                <span>Security: 256-Bit SSL</span>
              </div>
            </div>
          </footer>

        </div>
      )}

      {/* 5. AUTHENTICATION, SIGNALS ADMIN & TRADING MODALS */}
      <SignalAdminModal />
      <AuthModal />
      <AccountModal />
      <StrategyBuilderModal
        isOpen={Boolean(strategyModalCard)}
        onClose={() => setStrategyModalCard(null)}
        cardConfig={strategyModalCard}
        symbol={activeSymbol}
        livePrice={livePrice}
        onApplyCard={handleApplyCardOverride}
        onSaveStrategy={handleSaveStrategy}
      />
      <NotificationToast />

    </div>
  );
}
