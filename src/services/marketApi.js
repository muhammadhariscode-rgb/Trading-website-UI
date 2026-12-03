/**
 * Sharks TrueFind - Centralized Live Market Data Service
 * Connects directly to Finnhub Real-Time Financial API
 */

export const FINNHUB_API_KEY =
  import.meta.env.VITE_FINNHUB_API_KEY || 'dc6lglhr01qodsd5m700dc6lglhr01qodsd5m70g';

export const FINNHUB_SECRET_KEY =
  import.meta.env.VITE_FINNHUB_SECRET_KEY || 'dc6lglhr01qodsd5m71g';

const BASE_URL = 'https://finnhub.io/api/v1';

// Expanded global market directory (US, UK, Europe, India, Pakistan, Asia, ETFs & Crypto)
export const DEFAULT_MARKET_ASSETS = [
  // US Mega-Cap & Tech
  { symbol: 'TSLA', name: 'Tesla, Inc.', category: 'ev', algo: 'Breakout Channel', consensus: 'Strong Buy', defaultPrice: 138.45 },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', category: 'semi', algo: 'Trend Crossover', consensus: 'Strong Buy', defaultPrice: 142.80 },
  { symbol: 'AAPL', name: 'Apple Inc.', category: 'tech', algo: 'Core Quality', consensus: 'Buy', defaultPrice: 234.10 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', category: 'tech', algo: 'Volatility Squeeze', consensus: 'Buy', defaultPrice: 428.90 },
  { symbol: 'AMZN', name: 'Amazon.com, Inc.', category: 'tech', algo: 'Volume Surge', consensus: 'Strong Buy', defaultPrice: 212.50 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', category: 'tech', algo: 'Support Floor', consensus: 'Buy', defaultPrice: 184.20 },
  { symbol: 'META', name: 'Meta Platforms, Inc.', category: 'tech', algo: 'Momentum Cross', consensus: 'Strong Buy', defaultPrice: 615.30 },
  { symbol: 'AMD', name: 'Advanced Micro Devices', category: 'semi', algo: 'Trend Continuation', consensus: 'Buy', defaultPrice: 154.60 },
  { symbol: 'PLTR', name: 'Palantir Technologies', category: 'tech', algo: 'High-Volume Breakout', consensus: 'Strong Buy', defaultPrice: 68.40 },
  { symbol: 'NFLX', name: 'Netflix, Inc.', category: 'tech', algo: 'Momentum Run', consensus: 'Buy', defaultPrice: 875.20 },
  { symbol: 'UBER', name: 'Uber Technologies', category: 'tech', algo: 'Trend Shift', consensus: 'Buy', defaultPrice: 76.50 },
  { symbol: 'ORCL', name: 'Oracle Corporation', category: 'tech', algo: 'Cloud Growth', consensus: 'Buy', defaultPrice: 182.40 },
  { symbol: 'CRM', name: 'Salesforce, Inc.', category: 'tech', algo: 'Enterprise Moat', consensus: 'Buy', defaultPrice: 325.10 },
  { symbol: 'SHOP', name: 'Shopify Inc.', category: 'tech', algo: 'Breakout Wave', consensus: 'Buy', defaultPrice: 108.50 },
  { symbol: 'AVGO', name: 'Broadcom Inc.', category: 'semi', algo: 'AI Infrastructure', consensus: 'Strong Buy', defaultPrice: 174.20 },
  { symbol: 'INTC', name: 'Intel Corporation', category: 'semi', algo: 'Pullback Band', consensus: 'Hold', defaultPrice: 24.20 },
  // US Blue Chip & Finance
  { symbol: 'KO', name: 'The Coca-Cola Co.', category: 'value', algo: 'Quality Accumulate', consensus: 'Strong Buy', defaultPrice: 62.50 },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', category: 'value', algo: 'Banking Leader', consensus: 'Buy', defaultPrice: 242.60 },
  { symbol: 'V', name: 'Visa Inc.', category: 'value', algo: 'Global Payments', consensus: 'Strong Buy', defaultPrice: 312.40 },
  { symbol: 'MA', name: 'Mastercard Inc.', category: 'value', algo: 'Payment Moat', consensus: 'Strong Buy', defaultPrice: 525.80 },
  { symbol: 'WMT', name: 'Walmart Inc.', category: 'value', algo: 'Retail Stability', consensus: 'Buy', defaultPrice: 91.20 },
  { symbol: 'JNJ', name: 'Johnson & Johnson', category: 'value', algo: 'Defensive Value', consensus: 'Hold', defaultPrice: 155.40 },
  { symbol: 'BAC', name: 'Bank of America Corp.', category: 'value', algo: 'Deep Value Banking', consensus: 'Buy', defaultPrice: 46.80 },
  { symbol: 'AXP', name: 'American Express Co.', category: 'value', algo: 'Financial Network', consensus: 'Strong Buy', defaultPrice: 288.40 },
  { symbol: 'DIS', name: 'The Walt Disney Co.', category: 'value', algo: 'Turnaround Horizon', consensus: 'Hold', defaultPrice: 114.90 },
  { symbol: 'NKE', name: 'NIKE, Inc.', category: 'value', algo: 'Pullback Recovery', consensus: 'Hold', defaultPrice: 78.40 },
  // UK & Europe
  { symbol: 'SHEL.L', name: 'Shell plc (London)', category: 'global', algo: 'Energy Cashflow', consensus: 'Buy', defaultPrice: 26.80 },
  { symbol: 'HSBA.L', name: 'HSBC Holdings (London)', category: 'global', algo: 'Global Banking', consensus: 'Buy', defaultPrice: 7.45 },
  { symbol: 'AZN.L', name: 'AstraZeneca (London)', category: 'global', algo: 'Pharma Growth', consensus: 'Buy', defaultPrice: 112.00 },
  { symbol: 'SAP.DE', name: 'SAP SE (Frankfurt)', category: 'global', algo: 'Enterprise Cloud', consensus: 'Strong Buy', defaultPrice: 228.50 },
  { symbol: 'MC.PA', name: 'LVMH (Paris)', category: 'global', algo: 'Luxury Moat', consensus: 'Buy', defaultPrice: 645.00 },
  // India, Pakistan & Asia
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries (NSE)', category: 'global', algo: 'Conglomerate Leader', consensus: 'Buy', defaultPrice: 1310.00 },
  { symbol: 'TCS.NS', name: 'Tata Consultancy (NSE)', category: 'global', algo: 'IT Export Moat', consensus: 'Buy', defaultPrice: 4120.00 },
  { symbol: 'INFY.NS', name: 'Infosys Limited (NSE)', category: 'global', algo: 'Digital Services', consensus: 'Buy', defaultPrice: 1890.00 },
  { symbol: 'OGDC.KA', name: 'Oil & Gas Dev Co (PSX)', category: 'global', algo: 'Energy Value', consensus: 'Buy', defaultPrice: 185.00 },
  { symbol: 'LUCK.KA', name: 'Lucky Cement (PSX)', category: 'global', algo: 'Industrial Moat', consensus: 'Buy', defaultPrice: 980.00 },
  { symbol: 'TM', name: 'Toyota Motor Corp', category: 'global', algo: 'Global Auto Leader', consensus: 'Buy', defaultPrice: 182.00 },
  { symbol: 'BABA', name: 'Alibaba Group', category: 'global', algo: 'Deep Value Asia', consensus: 'Buy', defaultPrice: 92.40 },
  // ETFs & Major Indices
  { symbol: 'SPY', name: 'SPDR S&P 500 ETF', category: 'etf', algo: 'US Market Benchmark', consensus: 'Buy', defaultPrice: 598.40 },
  { symbol: 'QQQ', name: 'Invesco QQQ (NASDAQ 100)', category: 'etf', algo: 'Tech Index Leader', consensus: 'Strong Buy', defaultPrice: 512.20 },
  { symbol: 'GLD', name: 'SPDR Gold Shares ETF', category: 'etf', algo: 'Safe Haven Hedge', consensus: 'Buy', defaultPrice: 245.60 },
  // Crypto
  { symbol: 'COIN', name: 'Coinbase Global, Inc.', category: 'crypto', algo: 'Momentum Scalp', consensus: 'Strong Buy', defaultPrice: 312.80 },
  { symbol: 'BTC/USD', name: 'Bitcoin (Crypto)', category: 'crypto', algo: 'Daily Breakout', consensus: 'Strong Buy', defaultPrice: 96420.00 },
  { symbol: 'ETH/USD', name: 'Ethereum (Crypto)', category: 'crypto', algo: '4H Confluence', consensus: 'Buy', defaultPrice: 3540.20 },
  { symbol: 'SOL/USD', name: 'Solana (Crypto)', category: 'crypto', algo: 'High-Velocity Move', consensus: 'Strong Buy', defaultPrice: 218.40 }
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
    // Fallback to Yahoo Finance real-time quote (supports ALL global exchanges: LSE, NSE, PSX, EU, Asia, US)
    try {
      const yRes = await fetch(`/api/yahoo/v8/finance/chart/${encodeURIComponent(cleanSym)}?interval=1d&range=5d`);
      if (yRes.ok) {
        const yJson = await yRes.json();
        const meta = yJson?.chart?.result?.[0]?.meta;
        if (meta && typeof meta.regularMarketPrice === 'number' && meta.regularMarketPrice > 0) {
          const price = meta.regularMarketPrice;
          const prev = meta.chartPreviousClose || meta.previousClose || price;
          const diff = price - prev;
          const pct = prev > 0 ? (diff / prev) * 100 : 0;
          const isUp = diff >= 0;
          const formatted = {
            symbol: cleanSym,
            name: meta.longName || meta.shortName || `${cleanSym} Equity`,
            exchange: meta.exchangeName || 'GLOBAL',
            price: Number(price.toFixed(2)),
            change: `${isUp ? '+' : ''}${diff.toFixed(2)}`,
            changePercent: `${isUp ? '+' : ''}${pct.toFixed(2)}%`,
            isUp,
            high: Number((meta.regularMarketDayHigh || price).toFixed(2)),
            low: Number((meta.regularMarketDayLow || price).toFixed(2)),
            open: Number((meta.regularMarketOpen || price).toFixed(2)),
            prevClose: Number(prev.toFixed(2)),
            updatedAt: new Date().toLocaleTimeString(),
            source: 'Yahoo Finance Live'
          };
          quotesCache.set(cleanSym, { data: formatted, timestamp: Date.now() });
          return formatted;
        }
      }
    } catch {
      // fall through to local fallback
    }
    console.warn(`[marketApi] Live quote failed for ${cleanSym}, fallback used:`, err.message);
    return getFallbackQuote(cleanSym);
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
 * Search ALL Global Stock Markets (NASDAQ, NYSE, LSE, NSE/BSE, PSX, EU, Tokyo, ETFs, Crypto)
 * Uses Yahoo Finance Global Search proxy + Finnhub fallback.
 */
export async function searchGlobalCompanies(query) {
  const q = (query || '').trim();
  if (q.length < 1) return [];

  const results = [];
  const seen = new Set();

  // 1. Yahoo Finance Global Search (100,000+ global stocks, ETFs, indices, crypto)
  try {
    const res = await fetch(
      `/api/yahoo/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=20&newsCount=0`
    );
    if (res.ok) {
      const data = await res.json();
      for (const item of data.quotes || []) {
        if (!item.symbol) continue;
        const sym = item.symbol.toUpperCase();
        if (seen.has(sym)) continue;
        seen.add(sym);
        results.push({
          symbol: sym,
          description: item.longname || item.shortname || sym,
          exchange: item.exchDisp || item.exchange || 'GLOBAL',
          sector: item.sector || item.typeDisp || 'Equity',
          type: item.typeDisp || item.quoteType || 'EQUITY'
        });
      }
    }
  } catch {
    // fallback to Finnhub below
  }

  // 2. Merge Finnhub results if Yahoo returned few matches
  if (results.length < 6) {
    const fh = await searchFinnhubSymbols(q);
    for (const r of fh) {
      const sym = (r.symbol || '').toUpperCase();
      if (!sym || seen.has(sym)) continue;
      seen.add(sym);
      results.push({
        symbol: sym,
        description: r.description || sym,
        exchange: 'US',
        sector: r.type || 'Equity',
        type: r.type || 'Common Stock'
      });
    }
  }

  return results.slice(0, 20);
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
