import React, { useState } from 'react';

export default function MarketsPage({ onNavigate }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const indices = [
    { name: 'NASDAQ Composite', value: '19,842.10', change: '+1.42%', isUp: true },
    { name: 'S&P 500 Index', value: '5,984.20', change: '+0.82%', isUp: true },
    { name: 'Dow Jones Industrial', value: '43,910.00', change: '+0.45%', isUp: true },
    { name: 'Russell 2000', value: '2,310.50', change: '+1.85%', isUp: true }
  ];

  const marketAssets = [
    { symbol: 'TSLA', name: 'Tesla, Inc.', category: 'ev', price: 138.45, change: '+2.40%', isUp: true, high: 141.20, low: 122.90, volume: '84.62M', mktCap: '$440.2B', consensus: 'Strong Buy', algo: 'Fibonacci Breakout' },
    { symbol: 'NVDA', name: 'NVIDIA Corp.', category: 'semi', price: 142.80, change: '+5.12%', isUp: true, high: 144.00, low: 138.10, volume: '112.4M', mktCap: '$3.51T', consensus: 'Strong Buy', algo: 'EMA Golden Ribbon' },
    { symbol: 'BTC/USD', name: 'Bitcoin', category: 'crypto', price: 96420.00, change: '+3.85%', isUp: true, high: 98100.00, low: 94500.00, volume: '$42.8B', mktCap: '$1.91T', consensus: 'Strong Buy', algo: 'Daily RSI Divergence' },
    { symbol: 'ETH/USD', name: 'Ethereum', category: 'crypto', price: 3540.20, change: '+2.90%', isUp: true, high: 3610.00, low: 3420.00, volume: '$21.4B', mktCap: '$426.5B', consensus: 'Buy', algo: '4H Horizon Confluence' },
    { symbol: 'AAPL', name: 'Apple Inc.', category: 'tech', price: 234.10, change: '+1.15%', isUp: true, high: 235.80, low: 231.20, volume: '48.9M', mktCap: '$3.58T', consensus: 'Neutral', algo: 'Fibonacci Resistance' },
    { symbol: 'MSFT', name: 'Microsoft Corp.', category: 'tech', price: 428.90, change: '-0.35%', isUp: false, high: 432.50, low: 426.10, volume: '22.3M', mktCap: '$3.18T', consensus: 'Buy', algo: 'Bollinger Volatility' },
    { symbol: 'AMZN', name: 'Amazon.com, Inc.', category: 'tech', price: 212.50, change: '+1.80%', isUp: true, high: 214.20, low: 209.10, volume: '39.8M', mktCap: '$2.21T', consensus: 'Strong Buy', algo: 'Breakout Pullback' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', category: 'tech', price: 184.20, change: '+2.10%', isUp: true, high: 186.00, low: 181.40, volume: '28.1M', mktCap: '$2.29T', consensus: 'Buy', algo: 'EMA 50 Support' },
    { symbol: 'SOL/USD', name: 'Solana', category: 'crypto', price: 218.40, change: '+6.40%', isUp: true, high: 224.50, low: 204.00, volume: '$8.9B', mktCap: '$103.2B', consensus: 'Strong Buy', algo: 'High-Volume Breakout' },
    { symbol: 'AMD', name: 'Advanced Micro Devices', category: 'semi', price: 154.60, change: '+3.15%', isUp: true, high: 156.80, low: 149.90, volume: '54.2M', mktCap: '$250.1B', consensus: 'Buy', algo: 'Trend Continuation' }
  ];

  const filteredAssets = marketAssets.filter((asset) => {
    const matchesSearch =
      asset.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || asset.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 lg:p-8 animate-in fade-in duration-150">
      <div className="max-w-[1680px] mx-auto space-y-6">
        
        {/* Top Header */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-700">
                GLOBAL MARKET FEED · NASDAQ / CME / COINBASE
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Institutional Markets Screener & Watchlist
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
              Track real-time liquidity, daily volatility ranges, and algorithmic consensus ratings across global equities and digital assets.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('terminal')}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-2 cursor-pointer"
            >
              <span>Open TSLA in Terminal</span>
              <span>→</span>
            </button>
          </div>
        </div>

        {/* Major Indices Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {indices.map((idx, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs">
              <span className="text-[11px] font-bold text-slate-500 block">{idx.name}</span>
              <div className="flex items-baseline justify-between mt-1.5">
                <span className="text-lg font-mono font-black text-slate-900">{idx.value}</span>
                <span className="text-xs font-bold font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {idx.change}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-wrap items-center justify-between gap-4">
          
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Assets' },
              { id: 'tech', label: 'Mega-Cap Tech' },
              { id: 'semi', label: 'Semiconductors' },
              { id: 'ev', label: 'Clean Energy & Auto' },
              { id: 'crypto', label: 'Digital Assets' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative min-w-[260px]">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ticker, company or asset..."
              className="w-full pl-9 pr-3.5 py-1.5 text-xs bg-slate-50 focus:bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 transition"
            />
          </div>

        </div>

        {/* Screener Table */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-5">Asset</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">24h Change</th>
                  <th className="py-3 px-4">24h Range</th>
                  <th className="py-3 px-4">Volume</th>
                  <th className="py-3 px-4">Market Cap</th>
                  <th className="py-3 px-4">Algorithmic Consensus</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredAssets.map((asset) => (
                  <tr key={asset.symbol} className="hover:bg-slate-50/80 transition">
                    
                    {/* Symbol & Name */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-slate-800 text-xs border border-slate-200">
                          {asset.symbol.substring(0, 2)}
                        </div>
                        <div>
                          <span className="font-extrabold text-slate-900 block leading-tight">
                            {asset.symbol}
                          </span>
                          <span className="text-[11px] text-slate-400 block leading-tight">
                            {asset.name}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Price */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      ${asset.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>

                    {/* 24h Change */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 font-bold font-mono px-2 py-0.5 rounded text-xs ${
                          asset.isUp ? 'text-emerald-700 bg-emerald-50 border border-emerald-200' : 'text-rose-700 bg-rose-50 border border-rose-200'
                        }`}
                      >
                        {asset.change}
                      </span>
                    </td>

                    {/* 24h Range */}
                    <td className="py-3.5 px-4 text-[11px] font-mono text-slate-600">
                      ${asset.low.toLocaleString()} - ${asset.high.toLocaleString()}
                    </td>

                    {/* Volume */}
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {asset.volume}
                    </td>

                    {/* Market Cap */}
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {asset.mktCap}
                    </td>

                    {/* Algorithmic Consensus */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                            asset.consensus === 'Strong Buy'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : asset.consensus === 'Buy'
                              ? 'bg-blue-100 text-blue-800 border border-blue-300'
                              : 'bg-slate-100 text-slate-700 border border-slate-300'
                          }`}
                        >
                          {asset.consensus}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono hidden xl:inline">
                          ({asset.algo})
                        </span>
                      </div>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => onNavigate('terminal')}
                        className="px-3 py-1 bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 font-bold text-[11px] rounded-lg transition cursor-pointer"
                      >
                        Chart Terminal →
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
