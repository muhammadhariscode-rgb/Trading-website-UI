import React, { useState } from 'react';

export default function FormulaTooltip({
  title,
  inputs,
  params,
  description,
  align = 'right',
  dark = false
}) {
  const [open, setOpen] = useState(false);

  const alignClass =
    align === 'left'
      ? 'left-0'
      : align === 'center'
      ? 'left-1/2 -translate-x-1/2'
      : 'right-0';

  const appliedData = inputs || params || 'Live market price & multi-period chart data';

  return (
    <div
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={`Analysis details for ${title}`}
        className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center transition cursor-help border shrink-0 ${
          dark
            ? 'border-slate-600 bg-slate-800 text-slate-300 hover:bg-blue-600 hover:text-white hover:border-blue-500'
            : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-blue-600 hover:text-white hover:border-blue-600'
        }`}
      >
        ?
      </button>

      {open && (
        <div
          role="tooltip"
          className={`absolute top-full mt-2 ${alignClass} w-72 sm:w-80 bg-slate-950 text-white rounded-2xl p-4 shadow-2xl border border-slate-700/90 z-50 text-left pointer-events-auto`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-extrabold text-white tracking-tight">
              {title}
            </span>
            <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
              Live Data Applied
            </span>
          </div>

          <div className="bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-[11px] text-blue-200 leading-relaxed">
            <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400 block mb-0.5">
              Values Analyzed on Chart
            </span>
            <span className="font-mono font-semibold text-emerald-300 break-words">
              {appliedData}
            </span>
          </div>

          {description && (
            <p className="mt-2.5 text-[11px] text-slate-300 leading-relaxed font-sans font-normal">
              {description}
            </p>
          )}

          <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
            <span>Sharks TrueFind Engine</span>
            <span className="text-emerald-400 font-semibold">Proprietary Model</span>
          </div>
        </div>
      )}
    </div>
  );
}
