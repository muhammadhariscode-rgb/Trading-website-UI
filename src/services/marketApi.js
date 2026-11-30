/**
 * Sharks TrueFind - Centralized Live Market Data Service
 * Connects directly to Finnhub Real-Time Financial API
 */

export const FINNHUB_API_KEY =
  import.meta.env.VITE_FINNHUB_API_KEY || 'dc6lglhr01qodsd5m700dc6lglhr01qodsd5m70g';

export const FINNHUB_SECRET_KEY =
  import.meta.env.VITE_FINNHUB_SECRET_KEY || 'dc6lglhr01qodsd5m71g';

const BASE_URL = 'https://finnhub.io/api/v1';

// Initial default asset definitions with categories and quantitative strategy tags
export const DEFAULT_MARKET_ASSETS = [
  { symbol: 'TSLA', name: 'Tesla, Inc.', category: 'ev', algo: 'Fibonacci Breakout', consensus: 'Strong Buy', defaultPrice: 138.45 },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', category: 'semi', algo: 'EMA Golden Ribbon', consensus: 'Strong Buy', defaultPrice: 142.80 },
  { symbol: 'AAPL', name: 'Apple Inc.', category: 'tech', algo: 'Fibonacci Resistance', consensus: 'Neutral', defaultPrice: 234.10 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', category: 'tech', algo: 'Bollinger Volatility', consensus: 'Buy', defaultPrice: 428.90 },
  { symbol: 'AMZN', name: 'Amazon.com, Inc.', category: 'tech', algo: 'Breakout Pullback', consensus: 'Strong Buy', defaultPrice: 212.50 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', category: 'tech', algo: 'EMA 50 Support', consensus: 'Buy', defaultPrice: 184.20 },
  { symbol: 'META', name: 'Meta Platforms, Inc.', category: 'tech', algo: 'SuperTrend Bullish', consensus: 'Strong Buy', defaultPrice: 615.30 },
  { symbol: 'AMD', name: 'Advanced Micro Devices', category: 'semi', algo: 'Trend Continuation', consensus: 'Buy', defaultPrice: 154.60 },
  { symbol: 'PLTR', name: 'Palantir Technologies', category: 'tech', algo: 'High-Volume Breakout', consensus: 'Strong Buy', defaultPrice: 68.40 },
  { symbol: 'COIN', name: 'Coinbase Global, Inc.', category: 'crypto', algo: 'Momentum Scalp', consensus: 'Strong Buy', defaultPrice: 312.80 },
  { symbol: 'NFLX', name: 'Netflix, Inc.', category: 'tech', algo: 'Earnings Runup Wave', consensus: 'Buy', defaultPrice: 875.20 },
  { symbol: 'KO', name: 'The Coca-Cola Co.', category: 'value', algo: "Buffett Moat Accumulate", consensus: 'Strong Buy', defaultPrice: 62.50 },
  { symbol: 'BAC', name: 'Bank of America Corp.', category: 'value', algo: 'Deep Value Banking', consensus: 'Buy', defaultPrice: 46.80 },
  { symbol: 'AXP', name: 'American Express Co.', category: 'value', algo: 'Financial Network Moat', consensus: 'Strong Buy', defaultPrice: 288.40 },
  { symbol: 'INTC', name: 'Intel Corporation', category: 'semi', algo: 'Mean Reversion Bottom', consensus: 'Hold', defaultPrice: 24.20 },
  { symbol: 'UBER', name: 'Uber Technologies', category: 'tech', algo: 'MACD Divergence', consensus: 'Buy', defaultPrice: 76.50 },
  { symbol: 'DIS', name: 'The Walt Disney Co.', category: 'value', algo: 'Turnaround Horizon', consensus: 'Hold', defaultPrice: 114.90 },
  { symbol: 'BTC/USD', name: 'Bitcoin (Crypto)', category: 'crypto', algo: 'Daily RSI Divergence', consensus: 'Strong Buy', defaultPrice: 96420.00 },
  { symbol: 'ETH/USD', name: 'Ethereum (Crypto)', category: 'crypto', algo: '4H Horizon Confluence', consensus: 'Buy', defaultPrice: 3540.20 },
  { symbol: 'SOL/USD', name: 'Solana (Crypto)', category: 'crypto', algo: 'High-Velocity Breakout', consensus: 'Strong Buy', defaultPrice: 218.40 }
];

// In-memory cache to prevent excessive requests
const quotesCache = new Map();
const CACHE_TTL_MS = 25000; // 25 seconds cache

/**
 * Fetch a single live quote from Finnhub
 */
export async function fetchLiveQuote(symbol) {
  const cleanSym = symbol.toUpperCase().trim();
  
  // For crypto pairs like BTC/USD or SOL/USD, Finnhub uses BINANCE:BTCUSDT
  let apiSymbol = cleanSym;
  if (cleanSym === 'BTC/USD' || cleanSym === 'BTC') apiSymbol = 'BINANCE:BTCUSDT';
  else if (cleanSym === 'ETH/USD' || cleanSym === 'ETH') apiSymbol = 'BINANCE:ETHUSDT';
  else if (cleanSym === 'SOL/USD' || cleanSym === 'SOL') apiSymbol = 'BINANCE:SOLUSDT';

  // Check cache
  const cached = quotesCache.get(cleanSym);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const res = await fetch(
      `${BASE_URL}/quote?symbol=${encodeURIComponent(apiSymbol)}&token=${FINNHUB_API_KEY}`
    );
    if (!res.ok) {
      throw new Error(`Finnhub quote error: ${res.status}`);
    }
    const data = await res.json();

    // Check if Finnhub returned valid numbers (c is current price)
    if (data && typeof data.c === 'number' && data.c > 0) {
      const isUp = (data.d ?? 0) >= 0;
      const formatted = {
        symbol: cleanSym,
        price: data.c,
        change: `${isUp ? '+' : ''}${(data.d ?? 0).toFixed(2)}`,
        changePercent: `${isUp ? '+' : ''}${(data.dp ?? 0).toFixed(2)}%`,
        isUp,
        high: data.h || data.c,
        low: data.l || data.c,
        open: data.o || data.c,
        prevClose: data.pc || data.c,
        updatedAt: new Date(data.t ? data.t * 1000 : Date.now()).toLocaleTimeString(),
        source: 'Finnhub Live API'
      };

      quotesCache.set(cleanSym, { data: formatted, timestamp: Date.now() });
      return formatted;
    }
    throw new Error('Empty or zero quote received');
  } catch (err) {
    console.warn(`[marketApi] Live quote failed for ${cleanSym}, fallback used:`, err.message);
    const fallback = getFallbackQuote(cleanSym);
    return fallback;
  }
}

/**
 * Fetch multiple quotes concurrently for all shares
 */
export async function fetchMultipleQuotes(symbolsList) {
  const promises = symbolsList.map(async (item) => {
    const sym = typeof item === 'string' ? item : item.symbol;
    const quote = await fetchLiveQuote(sym);
    if (typeof item === 'object') {
      return {
        ...item,
        ...quote,
        price: quote.price,
        change: quote.changePercent,
        changeAmount: quote.change,
        isUp: quote.isUp,
        high: quote.high,
        low: quote.low
      };
    }
    return quote;
  });

  return Promise.all(promises);
}

/**
 * Search Finnhub for any stock ticker or company name
 */
export async function searchFinnhubSymbols(query) {
  if (!query || query.trim().length === 0) return [];
  try {
    const res = await fetch(
      `${BASE_URL}/search?q=${encodeURIComponent(query.trim())}&token=${FINNHUB_API_KEY}`
    );
    if (!res.ok) throw new Error('Search failed');
    const data = await res.json();
    return (data.result || [])
      .filter((r) => !r.symbol.includes('.') || r.type === 'Common Stock')
      .slice(0, 8);
  } catch (e) {
    console.error('Finnhub symbol search error:', e);
    return [];
  }
}

/**
 * Fetch company profile (Name, Logo, Industry, Market Cap)
 */
export async function fetchCompanyProfile(symbol) {
  try {
    const res = await fetch(
      `${BASE_URL}/stock/profile2?symbol=${encodeURIComponent(symbol)}&token=${FINNHUB_API_KEY}`
    );
    if (!res.ok) throw new Error('Profile fetch failed');
    return await res.json();
  } catch (e) {
    console.warn(`[marketApi] Profile failed for ${symbol}:`, e.message);
    return null;
  }
}

/**
 * Fallback quotes if user is offline or network fails
 */
function getFallbackQuote(symbol) {
  const match = DEFAULT_MARKET_ASSETS.find((a) => a.symbol === symbol);
  const base = match ? match.defaultPrice : 150.0;
  return {
    symbol,
    price: base,
    change: '+1.85',
    changePercent: '+1.25%',
    isUp: true,
    high: Number((base * 1.02).toFixed(2)),
    low: Number((base * 0.98).toFixed(2)),
    open: base,
    prevClose: Number((base * 0.99).toFixed(2)),
    updatedAt: new Date().toLocaleTimeString(),
    source: 'Local Fallback'
  };
}
