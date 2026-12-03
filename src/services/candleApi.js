/**
 * Real Historical OHLC Candlestick Service
 * - Crypto (BTC/USD, ETH/USD, SOL/USD): Binance Public Klines API (via /api/binance proxy)
 * - Stocks (TSLA, NVDA, AAPL, etc.): Yahoo Finance Chart API (via /api/yahoo proxy)
 */

const BINANCE_INTERVAL_MAP = {
  '1m': '1m',
  '5m': '5m',
  '15m': '15m',
  '1H': '1h',
  '4H': '4h',
  '1D': '1d',
  '1W': '1w'
};

const YAHOO_CONFIG_MAP = {
  '1m': { interval: '1m', range: '1d' },
  '5m': { interval: '5m', range: '5d' },
  '15m': { interval: '15m', range: '5d' },
  '1H': { interval: '1h', range: '1mo' },
  '4H': { interval: '1h', range: '3mo' },
  '1D': { interval: '1d', range: '6mo' },
  '1W': { interval: '1wk', range: '2y' }
};

export function isCryptoSymbol(symbol) {
  const s = (symbol || '').toUpperCase().trim();
  return s.includes('/') || ['BTC', 'ETH', 'SOL', 'BTCUSDT', 'ETHUSDT', 'SOLUSDT'].includes(s);
}

export function toBinancePair(symbol) {
  const s = (symbol || '').toUpperCase().trim();
  if (s === 'BTC/USD' || s === 'BTC') return 'BTCUSDT';
  if (s === 'ETH/USD' || s === 'ETH') return 'ETHUSDT';
  if (s === 'SOL/USD' || s === 'SOL') return 'SOLUSDT';
  return s.replace('/USD', 'USDT').replace('/', '');
}

export function toTradingViewSymbol(symbol, exchange = 'NASDAQ') {
  const s = (symbol || 'TSLA').toUpperCase().trim();
  if (isCryptoSymbol(s)) {
    return `BINANCE:${toBinancePair(s)}`;
  }
  const ex = (exchange || 'NASDAQ').toUpperCase();
  return `${ex}:${s}`;
}

export function toTradingViewInterval(timeframe = '1H') {
  const map = {
    '1m': '1',
    '5m': '5',
    '15m': '15',
    '1H': '60',
    '4H': '240',
    '1D': 'D',
    '1W': 'W'
  };
  return map[timeframe] || '60';
}

function formatCandleTime(tsMs, timeframe) {
  const d = new Date(tsMs);
  const isLong = timeframe === '1D' || timeframe === '1W';
  return {
    time: isLong
      ? d.toLocaleDateString([], { month: 'short', day: 'numeric' })
      : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    date: d.toLocaleDateString([], { month: 'short', day: 'numeric' })
  };
}

async function fetchBinanceCandles(symbol, timeframe = '1H', limit = 120) {
  const pair = toBinancePair(symbol);
  const interval = BINANCE_INTERVAL_MAP[timeframe] || '1h';
  const urls = [
    `/api/binance/api/v3/klines?symbol=${encodeURIComponent(pair)}&interval=${interval}&limit=${limit}`,
    `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(pair)}&interval=${interval}&limit=${limit}`
  ];

  let lastErr;
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Binance HTTP ${res.status}`);
      const rows = await res.json();
      if (!Array.isArray(rows) || rows.length === 0) throw new Error('Empty Binance klines');

      const candles = rows.map((k) => {
        const open = Number(parseFloat(k[1]).toFixed(2));
        const high = Number(parseFloat(k[2]).toFixed(2));
        const low = Number(parseFloat(k[3]).toFixed(2));
        const close = Number(parseFloat(k[4]).toFixed(2));
        const volume = Math.round(parseFloat(k[5]) || 0);
        const { time, date } = formatCandleTime(k[0], timeframe);
        return { time, date, open, high, low, close, volume, isUp: close >= open };
      });

      return {
        candles,
        latestPrice: candles[candles.length - 1].close,
        source: 'Binance Real OHLC'
      };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Binance fetch failed');
}

async function fetchYahooCandles(symbol, timeframe = '1H', limit = 120) {
  const cleanSym = (symbol || 'TSLA').toUpperCase().trim();
  const cfg = YAHOO_CONFIG_MAP[timeframe] || YAHOO_CONFIG_MAP['1H'];
  const url = `/api/yahoo/v8/finance/chart/${encodeURIComponent(cleanSym)}?interval=${cfg.interval}&range=${cfg.range}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Yahoo Finance HTTP ${res.status}`);
  const json = await res.json();
  const result = json?.chart?.result?.[0];
  const timestamps = result?.timestamp;
  const quote = result?.indicators?.quote?.[0];

  if (!Array.isArray(timestamps) || !quote) {
    throw new Error('Invalid Yahoo Finance chart payload');
  }

  let candles = [];
  for (let i = 0; i < timestamps.length; i++) {
    const o = quote.open?.[i];
    const h = quote.high?.[i];
    const l = quote.low?.[i];
    const c = quote.close?.[i];
    if (o == null || h == null || l == null || c == null) continue;
    const { time, date } = formatCandleTime(timestamps[i] * 1000, timeframe);
    candles.push({
      time,
      date,
      open: Number(o.toFixed(2)),
      high: Number(h.toFixed(2)),
      low: Number(l.toFixed(2)),
      close: Number(c.toFixed(2)),
      volume: Math.round(quote.volume?.[i] || 0),
      isUp: c >= o
    });
  }

  // For 4H timeframe, aggregate 1H bars in groups of 4
  if (timeframe === '4H' && candles.length >= 4) {
    const grouped = [];
    for (let i = 0; i < candles.length; i += 4) {
      const slice = candles.slice(i, i + 4);
      const open = slice[0].open;
      const close = slice[slice.length - 1].close;
      const high = Math.max(...slice.map((x) => x.high));
      const low = Math.min(...slice.map((x) => x.low));
      const volume = slice.reduce((sum, x) => sum + x.volume, 0);
      grouped.push({
        time: slice[slice.length - 1].time,
        date: slice[slice.length - 1].date,
        open,
        high,
        low,
        close,
        volume,
        isUp: close >= open
      });
    }
    candles = grouped;
  }

  if (candles.length === 0) throw new Error('No valid Yahoo OHLC bars');
  const sliced = candles.slice(-limit);
  return {
    candles: sliced,
    latestPrice: result?.meta?.regularMarketPrice || sliced[sliced.length - 1].close,
    source: 'Yahoo Finance Real OHLC'
  };
}

export async function fetchRealCandles(symbol, timeframe = '1H', limit = 120) {
  if (isCryptoSymbol(symbol)) {
    return fetchBinanceCandles(symbol, timeframe, limit);
  }
  return fetchYahooCandles(symbol, timeframe, limit);
}
