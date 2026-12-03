import React, { useState } from 'react';
import FormulaTooltip from './FormulaTooltip';

export function computeExtraStrategies(candles, livePrice, getCardOverride) {
  const p = Number(livePrice) || 150;
  const list = Array.isArray(candles) && candles.length > 0 ? candles : [];
  const recent20 = list.slice(-20);
  const recent5 = list.slice(-5);
  const latest = recent20[recent20.length - 1] || { open: p * 0.995, high: p * 1.01, low: p * 0.99, close: p, volume: 350000 };
  const prev = recent20[recent20.length - 2] || latest;

  const high20 = recent20.length ? Math.max(...recent20.map((c) => c.high)) : p * 1.04;
  const low20 = recent20.length ? Math.min(...recent20.map((c) => c.low)) : p * 0.96;
  const avgClose20 = recent20.length ? recent20.reduce((s, c) => s + c.close, 0) / recent20.length : p;
  const avgClose5 = recent5.length ? recent5.reduce((s, c) => s + c.close, 0) / recent5.length : p;
  const avgVol20 = recent20.length ? recent20.reduce((s, c) => s + (c.volume || 0), 0) / recent20.length : 350000;
  const latestVol = latest.volume || avgVol20;
  const volRatio = avgVol20 > 0 ? latestVol / avgVol20 : 1.0;
  const rangePct = avgClose20 > 0 ? ((high20 - low20) / avgClose20) * 100 : 4.5;
  const devPct = avgClose20 > 0 ? ((p - avgClose20) / avgClose20) * 100 : 0;

  // Derived simple metrics for the 6 new strategies
  const gapPct = prev.close > 0 ? ((latest.open - prev.close) / prev.close) * 100 : 0.4;
  const upCandles5 = recent5.filter((c) => c.close >= c.open).length;
  const higherHigh = recent5.length >= 2 && recent5[recent5.length - 1].high >= recent5[0].high;
  const bouncePct = latest.low > 0 ? ((p - latest.low) / latest.low) * 100 : 0.8;
  const candleRange = Math.max(0.01, latest.high - latest.low);
  const closePosPct = Math.round(((p - latest.low) / candleRange) * 100);
  const upside = Math.max(0.5, high20 * 1.04 - p);
  const downside = Math.max(0.5, p - low20 * 0.985);
  const rrRatio = Number((upside / downside).toFixed(1));

  const evalCard = (id, defEntry, defTarget, defStop, defaultTone, simpleHint) => {
    const ov = getCardOverride(id);
    const dir = ov?.direction || 'BUY';
    const entry = ov?.entryPrice ?? Number(defEntry.toFixed(2));
    const target = ov?.targetPrice ?? Number(defTarget.toFixed(2));
    const stop = ov?.stopLoss ?? Number(defStop.toFixed(2));

    let tone = defaultTone;
    let action = defaultTone === 'buy' ? 'BUY' : defaultTone === 'sell' ? 'DO NOT BUY' : 'WAIT';
    if (ov) {
      if (dir === 'SELL' || p <= stop) {
        tone = 'sell';
        action = 'DO NOT BUY';
      } else if (p < target * 0.995) {
        tone = 'buy';
        action = 'BUY';
      } else {
        tone = 'wait';
        action = 'WAIT';
      }
    }
    return {
      entry,
      target,
      stop,
      direction: dir,
      isCustom: Boolean(ov),
      customParam: ov?.customParam || '',
      customFormulaNote: ov?.customFormulaNote || '',
      simpleHint: ov?.customFormulaNote || simpleHint,
      verdict: { action, tone }
    };
  };

  const breakoutTone = p >= high20 * 0.985 ? 'buy' : p <= low20 * 1.01 ? 'sell' : 'wait';
  const volTone = volRatio >= 1.15 && p >= avgClose5 ? 'buy' : volRatio >= 1.25 && p < avgClose5 ? 'sell' : 'wait';
  const revTone = devPct <= -1.0 ? 'buy' : devPct >= 3.5 ? 'sell' : 'wait';
  const crossTone = avgClose5 >= avgClose20 ? 'buy' : avgClose5 < avgClose20 * 0.99 ? 'sell' : 'wait';
  const sqTone = rangePct <= 5.8 && p >= avgClose20 ? 'buy' : rangePct > 10 ? 'sell' : 'wait';
  const demTone = ((p - low20) / p) * 100 <= 7.5 ? 'buy' : 'wait';
  const gapTone = gapPct >= 0.25 ? 'buy' : gapPct <= -0.6 ? 'sell' : 'wait';
  const hhTone = higherHigh && upCandles5 >= 3 ? 'buy' : upCandles5 <= 1 ? 'sell' : 'wait';
  const dipTone = bouncePct >= 0.4 && p >= latest.open ? 'buy' : bouncePct < 0.15 ? 'wait' : 'wait';
  const rrTone = rrRatio >= 1.8 ? 'buy' : rrRatio < 1.0 ? 'sell' : 'wait';
  const trendTone = upCandles5 >= 3 ? 'buy' : upCandles5 <= 1 ? 'sell' : 'wait';
  const closeTone = closePosPct >= 62 ? 'buy' : closePosPct <= 30 ? 'sell' : 'wait';

  return [
    {
      id: 'breakout',
      tag: 'Breakout',
      title: 'Breakout Channel',
      ...evalCard('breakout', high20 * 0.99, high20 * 1.06, low20, breakoutTone,
        breakoutTone === 'buy' ? 'Price is pushing above recent highs.' : breakoutTone === 'sell' ? 'Price slipping near bottom floor.' : 'Moving sideways inside range.'),
      tooltipInputs: `Live: $${p.toFixed(2)} | Range: $${low20.toFixed(2)} – $${high20.toFixed(2)}`,
      tooltipDesc: 'Checks whether price is breaking out above recent highs or falling below recent lows.'
    },
    {
      id: 'volumeSurge',
      tag: 'Volume',
      title: 'Volume Surge',
      ...evalCard('volumeSurge', p * 0.985, p * 1.055, p * 0.955, volTone,
        volTone === 'buy' ? `Strong buyer volume (${volRatio.toFixed(1)}x avg).` : volTone === 'sell' ? 'Heavy selling volume spike.' : 'Steady, normal trading activity.'),
      tooltipInputs: `Live Vol: ${(latestVol / 1000).toFixed(0)}K | Avg: ${(avgVol20 / 1000).toFixed(0)}K`,
      tooltipDesc: 'Compares current buying activity against the recent average to confirm real interest.'
    },
    {
      id: 'meanRev',
      tag: 'Pullback',
      title: 'Pullback Value Band',
      ...evalCard('meanRev', avgClose20 * 0.975, avgClose20 * 1.03, avgClose20 * 0.945, revTone,
        revTone === 'buy' ? 'Trading at a discount below average.' : revTone === 'sell' ? 'Stretched high above recent average.' : 'Fairly priced near recent average.'),
      tooltipInputs: `Live: $${p.toFixed(2)} | Recent Avg: $${avgClose20.toFixed(2)}`,
      tooltipDesc: 'Finds dips below the recent average price that often bounce back up.'
    },
    {
      id: 'momCross',
      tag: 'Trend',
      title: 'Trend Crossover',
      ...evalCard('momCross', avgClose5 * 0.99, p * 1.06, avgClose20 * 0.97, crossTone,
        crossTone === 'buy' ? 'Short-term trend is rising above baseline.' : crossTone === 'sell' ? 'Short-term trend dropped below baseline.' : 'Trend is flat — waiting for direction.'),
      tooltipInputs: `Fast: $${avgClose5.toFixed(2)} | Baseline: $${avgClose20.toFixed(2)}`,
      tooltipDesc: 'Compares short-term movement against medium-term direction to catch trend shifts.'
    },
    {
      id: 'volSqueeze',
      tag: 'Squeeze',
      title: 'Volatility Squeeze',
      ...evalCard('volSqueeze', p * 0.99, p * 1.07, p * 0.96, sqTone,
        sqTone === 'buy' ? 'Tight price coil — big upward move likely.' : sqTone === 'sell' ? 'Wide swings — higher short-term risk.' : 'Normal price movement range.'),
      tooltipInputs: `Range Width: ${rangePct.toFixed(1)}% | Live: $${p.toFixed(2)}`,
      tooltipDesc: 'Spots calm, tight price ranges that often lead to fast breakouts.'
    },
    {
      id: 'demandZone',
      tag: 'Support',
      title: 'Support & Demand Floor',
      ...evalCard('demandZone', low20 * 1.005, high20 * 1.02, low20 * 0.975, demTone,
        demTone === 'buy' ? `Buyers defending floor at $${low20.toFixed(2)}.` : 'Price approaching upper resistance ceiling.'),
      tooltipInputs: `Floor: $${low20.toFixed(2)} | Ceiling: $${high20.toFixed(2)}`,
      tooltipDesc: 'Shows the key price floor where buyers have repeatedly stepped in.'
    },
    {
      id: 'gapMom',
      tag: 'Momentum',
      title: 'Opening Gap Strength',
      ...evalCard('gapMom', p * 0.99, p * 1.05, p * 0.96, gapTone,
        gapTone === 'buy' ? `Positive open momentum (+${gapPct.toFixed(2)}%).` : gapTone === 'sell' ? `Weak opening gap (${gapPct.toFixed(2)}%).` : 'Flat open — watching follow-through.'),
      tooltipInputs: `Open: $${latest.open.toFixed(2)} | Prev Close: $${prev.close.toFixed(2)}`,
      tooltipDesc: 'Checks whether fresh session buying pushed the price higher from the previous close.'
    },
    {
      id: 'higherHigh',
      tag: 'Structure',
      title: 'Higher-High Uptrend',
      ...evalCard('higherHigh', p * 0.985, p * 1.06, low20 * 0.99, hhTone,
        hhTone === 'buy' ? `${upCandles5}/5 recent candles green — healthy climb.` : hhTone === 'sell' ? 'Lower lows forming — caution advised.' : 'Mixed candles — no clear stair-step yet.'),
      tooltipInputs: `Green Bars: ${upCandles5}/5 | High: $${high20.toFixed(2)}`,
      tooltipDesc: 'Verifies whether the stock is steadily climbing with higher highs and higher lows.'
    },
    {
      id: 'dipRecovery',
      tag: 'Rebound',
      title: 'Dip-Buy Recovery',
      ...evalCard('dipRecovery', latest.low * 1.005, p * 1.045, latest.low * 0.985, dipTone,
        dipTone === 'buy' ? `Bounced +${bouncePct.toFixed(1)}% off session low.` : 'Waiting for buyers to lift off lows.'),
      tooltipInputs: `Session Low: $${latest.low.toFixed(2)} | Live: $${p.toFixed(2)}`,
      tooltipDesc: 'Detects quick buyer rebounds after intraday dips.'
    },
    {
      id: 'riskReward',
      tag: 'Risk Check',
      title: 'Reward-to-Risk Filter',
      ...evalCard('riskReward', p, high20 * 1.04, low20 * 0.985, rrTone,
        rrTone === 'buy' ? `Good ${rrRatio}:1 reward vs downside risk.` : rrTone === 'sell' ? `Low ${rrRatio}:1 payoff — risky entry.` : `Moderate ${rrRatio}:1 risk-reward balance.`),
      tooltipInputs: `Upside: +$${upside.toFixed(2)} | Risk: -$${downside.toFixed(2)} (${rrRatio}:1)`,
      tooltipDesc: 'Checks whether the potential upside reward is comfortably larger than the downside risk.'
    },
    {
      id: 'trendSteady',
      tag: 'Strength',
      title: 'Trend Consistency',
      ...evalCard('trendSteady', p * 0.99, p * 1.05, p * 0.96, trendTone,
        trendTone === 'buy' ? 'Consistent upward buying pressure.' : trendTone === 'sell' ? 'Persistent selling pressure.' : 'Choppy movement — stay patient.'),
      tooltipInputs: `Positive Sessions: ${upCandles5} of 5 | Live: $${p.toFixed(2)}`,
      tooltipDesc: 'Measures how smooth and reliable the current price direction is.'
    },
    {
      id: 'closingStrength',
      tag: 'Finish',
      title: 'Buyer Closing Power',
      ...evalCard('closingStrength', p * 0.99, p * 1.05, latest.low * 0.98, closeTone,
        closeTone === 'buy' ? `Trading near top (${closePosPct}%) of range.` : closeTone === 'sell' ? `Weak finish near bottom (${closePosPct}%).` : `Mid-range finish (${closePosPct}%).`),
      tooltipInputs: `Range Position: ${closePosPct}% | High: $${latest.high.toFixed(2)}`,
      tooltipDesc: 'Shows whether buyers or sellers are in control near the top or bottom of each candle.'
    }
  ];
}

export default function ExtraStrategiesGrid({
  strategies,
  activeSymbol,
  onCustomize
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'buy' | 'wait' | 'sell'

  const buyCount = strategies.filter((s) => s.verdict.tone === 'buy').length;
  const waitCount = strategies.filter((s) => s.verdict.tone === 'wait').length;
  const sellCount = strategies.filter((s) => s.verdict.tone === 'sell').length;

  const visible = filter === 'all' ? strategies : strategies.filter((s) => s.verdict.tone === filter);

  return (
    <div className="space-y-3">
      {/* Simple Header + 1-Click Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-black text-slate-900 tracking-tight">
            All Live Strategies for {activeSymbol} ({strategies.length} Models)
          </h3>
          <p className="text-xs text-slate-500">
            Simple overview: green means <strong>Buy</strong>, amber means <strong>Wait</strong>, red means <strong>Avoid</strong>. Click <strong>⚙ Edit</strong> on any card to enter your own target.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 text-[11px] font-bold shadow-2xs">
          {[
            { id: 'all', label: `All (${strategies.length})` },
            { id: 'buy', label: `✓ Buy (${buyCount})` },
            { id: 'wait', label: `⏸ Wait (${waitCount})` },
            { id: 'sell', label: `✗ Avoid (${sellCount})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                filter === tab.id
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Compact 4-Column Easy-to-Read Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {visible.map((s) => {
          const isBuy = s.verdict.tone === 'buy';
          const isSell = s.verdict.tone === 'sell';
          return (
            <div
              key={s.id}
              className={`bg-white rounded-xl border p-3.5 shadow-2xs hover:shadow-sm transition flex flex-col justify-between ${
                isBuy ? 'border-emerald-200 hover:border-emerald-400' : isSell ? 'border-rose-200 hover:border-rose-400' : 'border-slate-200 hover:border-amber-300'
              }`}
            >
              <div>
                {/* Top Row: Title + Compact Controls */}
                <div className="flex items-start justify-between gap-1.5">
                  <div className="min-w-0">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block leading-none">
                      {s.tag} {s.isCustom ? '· CUSTOM' : ''}
                    </span>
                    <h4 className="font-bold text-slate-900 text-xs mt-1 truncate">{s.title}</h4>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onCustomize({
                          id: s.id,
                          title: s.title,
                          entryPrice: s.entry,
                          targetPrice: s.target,
                          stopLoss: s.stop,
                          direction: s.direction,
                          customParam: s.customParam || s.tag,
                          customFormulaNote: s.customFormulaNote || ''
                        })
                      }
                      className="px-1.5 py-0.5 text-[10px] font-bold bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-600 rounded border border-slate-200 transition cursor-pointer"
                      title="Edit values & save strategy"
                    >
                      ⚙ Edit
                    </button>
                    <FormulaTooltip
                      title={s.title}
                      inputs={s.tooltipInputs}
                      description={s.tooltipDesc}
                    />
                  </div>
                </div>

                {/* Plain-English 1-Line Explanation */}
                <p className="text-[11px] text-slate-600 mt-2 leading-snug line-clamp-2">
                  {s.simpleHint}
                </p>

                {/* Compact Price Strip */}
                <div className="mt-2.5 grid grid-cols-3 gap-1 bg-slate-50 rounded-lg p-1.5 border border-slate-100 text-center font-mono">
                  <div>
                    <span className="text-[8px] font-sans font-bold uppercase text-slate-400 block">Entry</span>
                    <span className="text-[11px] font-bold text-slate-800">${s.entry.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-[8px] font-sans font-bold uppercase text-emerald-600 block">Target</span>
                    <span className="text-[11px] font-bold text-emerald-700">${s.target.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-[8px] font-sans font-bold uppercase text-rose-600 block">Stop</span>
                    <span className="text-[11px] font-bold text-rose-700">${s.stop.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Clear Verdict Pill */}
              <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                <span className="text-slate-400 font-semibold">System Reply</span>
                <span
                  className={`font-black px-2 py-0.5 rounded-md ${
                    isBuy
                      ? 'bg-emerald-600 text-white'
                      : isSell
                      ? 'bg-rose-600 text-white'
                      : 'bg-amber-100 text-amber-900 border border-amber-300'
                  }`}
                >
                  {isBuy ? '✓ BUY' : isSell ? '✗ DO NOT BUY' : '⏸ WAIT'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
