import React, { useState } from 'react';
import { Cpu, ChevronDown, ChevronUp } from 'lucide-react';

/**
 * Interactive "Under the Hood" architecture explainer pill.
 * Surfaces the real backend engineering pipeline powering the current feature.
 */
export const UnderTheHoodBadge = ({ title, steps = [] }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-500/10 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20 transition-colors cursor-pointer"
      >
        <Cpu className="w-3 h-3" />
        <span>Under the Hood</span>
        {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>

      {open && (
        <div className="mt-2 p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-slate-900 shadow-lg max-w-xl space-y-2">
          <div className="text-xs font-bold text-slate-900 dark:text-white">{title}</div>
          <ol className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300 list-decimal list-inside">
            {steps.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
};
