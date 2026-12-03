import React, { useState, useEffect, useRef } from 'react';
import { searchGlobalCompanies, DEFAULT_MARKET_ASSETS } from '../services/marketApi';

export default function CompanySearchDropdown({
  activeSymbol,
  activeName,
  activeExchange,
  priceDirection,
  registry,
  onSelectCompany
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  // Close on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  // Debounced live Global Market search (ALL exchanges worldwide via Yahoo Finance + Finnhub)
  useEffect(() => {
    const q = query.trim();
    if (q.length < 1) {
      setRemoteResults([]);
      setIsSearching(false);
      return;
    }
    let cancelled = false;
    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await searchGlobalCompanies(q);
        if (!cancelled) {
          setRemoteResults(res || []);
        }
      } catch {
        if (!cancelled) setRemoteResults([]);
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    }, 220);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  // Combine registry + expanded global directory for instant browsing
  const localMap = new Map();
  Object.entries(registry).forEach(([sym, info]) => {
    localMap.set(sym, { symbol: sym, name: info.name, exchange: info.exchange, sector: info.sector });
  });
  DEFAULT_MARKET_ASSETS.forEach((a) => {
    if (!localMap.has(a.symbol)) {
      localMap.set(a.symbol, { symbol: a.symbol, name: a.name, exchange: a.category.toUpperCase(), sector: a.algo });
    }
  });
  const localList = Array.from(localMap.values());

  const qLower = query.trim().toLowerCase();
  const filteredLocal = qLower
    ? localList.filter(
        (item) =>
          item.symbol.toLowerCase().includes(qLower) ||
          item.name.toLowerCase().includes(qLower) ||
          (item.sector || '').toLowerCase().includes(qLower)
      )
    : localList;

  // Merge remote global matches not already in local list
  const localSet = new Set(filteredLocal.map((i) => i.symbol.toUpperCase()));
  const extraRemote = remoteResults
    .filter((r) => r.symbol && !localSet.has(r.symbol.toUpperCase()))
    .map((r) => ({
      symbol: r.symbol.toUpperCase(),
      name: r.description || r.symbol,
      exchange: r.exchange || r.type || 'GLOBAL',
      sector: r.sector || 'Global Market'
    }));

  const combined = [...filteredLocal, ...extraRemote].slice(0, 25);

  const pick = (item) => {
    onSelectCompany(item.symbol, item.name);
    setOpen(false);
    setQuery('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (combined.length > 0) {
      pick(combined[0]);
    } else if (query.trim()) {
      pick({ symbol: query.trim().toUpperCase(), name: `${query.trim().toUpperCase()} Equity` });
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      {/* Exact clickable Company Name Pill */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-2 bg-slate-100 hover:bg-blue-50 border rounded-lg px-3 py-1.5 transition cursor-pointer group ${
          open ? 'border-blue-500 ring-2 ring-blue-200 bg-white' : 'border-slate-200 hover:border-blue-300'
        }`}
        title="Click to search and switch any company"
      >
        <div className={`w-2.5 h-2.5 rounded-full ${priceDirection === 'down' ? 'bg-rose-500' : 'bg-emerald-500'} animate-pulse shrink-0`}></div>
        <div className="flex items-center gap-1.5 text-left">
          <span className="text-xs font-black text-slate-900 tracking-wide">{activeSymbol}</span>
          <span className="text-[11px] text-slate-500 font-medium">{activeName} · {activeExchange}</span>
        </div>
        <svg
          className={`w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-transform ml-1 ${open ? 'rotate-180 text-blue-600' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      {/* Search & Select Dropdown */}
      {open && (
        <div className="absolute left-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden animate-in fade-in duration-100">
          <form onSubmit={handleSubmit} className="p-3 border-b border-slate-100 bg-slate-50/80">
            <div className="relative">
              <svg
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ANY global company (Apple, Reliance, Shell, Toyota, OGDC...)"
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold text-slate-900"
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400 px-1">
              <span className="font-semibold text-emerald-700">🌍 All Global Markets (NASDAQ · NYSE · LSE · NSE · PSX · EU · Crypto)</span>
              {isSearching && <span className="text-blue-600 font-bold">Searching...</span>}
            </div>
          </form>

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
            {combined.length === 0 ? (
              <div className="p-5 text-center text-xs text-slate-500">
                No match found. Press <strong>Enter</strong> to load <strong className="font-mono uppercase">{query}</strong> directly.
              </div>
            ) : (
              combined.map((item) => {
                const isSelected = item.symbol === activeSymbol;
                return (
                  <button
                    key={`${item.symbol}-${item.exchange}`}
                    type="button"
                    onClick={() => pick(item)}
                    className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-blue-50 transition cursor-pointer ${
                      isSelected ? 'bg-blue-50/70' : 'bg-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-black text-slate-900">{item.symbol}</span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-100 text-slate-500">
                          {item.exchange}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-600 truncate block mt-0.5">{item.name}</span>
                    </div>
                    {isSelected ? (
                      <span className="text-[10px] font-black text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full shrink-0">
                        Active
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-slate-400 shrink-0">Select →</span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
