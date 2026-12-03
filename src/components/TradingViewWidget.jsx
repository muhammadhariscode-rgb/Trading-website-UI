import React, { useEffect, useRef } from 'react';
import { toTradingViewSymbol, toTradingViewInterval } from '../services/candleApi';

export default function TradingViewWidget({ symbol, exchange = 'NASDAQ', timeframe = '1H' }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.innerHTML = '';

    const widgetDiv = document.createElement('div');
    widgetDiv.className = 'tradingview-widget-container__widget';
    widgetDiv.style.height = '100%';
    widgetDiv.style.width = '100%';
    container.appendChild(widgetDiv);

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: toTradingViewSymbol(symbol, exchange),
      interval: toTradingViewInterval(timeframe),
      timezone: 'Etc/UTC',
      theme: 'light',
      style: '1',
      locale: 'en',
      allow_symbol_change: true,
      calendar: false,
      studies: ['STD;EMA', 'STD;RSI'],
      support_host: 'https://www.tradingview.com'
    });
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [symbol, exchange, timeframe]);

  return (
    <div className="w-full h-[540px] bg-white relative">
      <div
        ref={containerRef}
        className="tradingview-widget-container w-full h-full"
      />
    </div>
  );
}
