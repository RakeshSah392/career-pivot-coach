import React, { useState, useRef, useEffect } from 'react';
import { Copy, Check, Code2, BookOpen, Bug, Wrench, Terminal, CheckCircle2 } from 'lucide-react';

/** Determine display language label for the code block header. */
const detectLabel = (code, section) => {
  const isMultiline = typeof code === 'string' && code.includes('\n');
  if (!isMultiline) return { label: 'Key Takeaway', isCode: false };
  if (section === 'sql_db') return { label: 'SQL', isCode: true };
  if (section?.startsWith('dsa_') || section === 'frontend') {
    return { label: 'JavaScript', isCode: true };
  }
  return { label: 'Solution Code', isCode: true };
};

const VARIANT_STYLES = {
  default: {
    wrap: 'border-slate-300 dark:border-indigo-500/35 bg-slate-50 dark:bg-slate-950',
    bar: 'bg-slate-200/80 dark:bg-slate-900 border-slate-300 dark:border-slate-800',
    title: 'text-slate-700 dark:text-indigo-300',
    Icon: Code2,
  },
  bug: {
    wrap: 'border-rose-300 dark:border-rose-500/40 bg-rose-50/30 dark:bg-slate-950',
    bar: 'bg-rose-100/80 dark:bg-rose-950/50 border-rose-200 dark:border-rose-500/30',
    title: 'text-rose-800 dark:text-rose-300',
    Icon: Bug,
  },
  broken: {
    wrap: 'border-amber-300 dark:border-amber-500/40 bg-amber-50/30 dark:bg-slate-950',
    bar: 'bg-amber-100/80 dark:bg-amber-950/50 border-amber-200 dark:border-amber-500/30',
    title: 'text-amber-800 dark:text-amber-300',
    Icon: Wrench,
  },
  snippet: {
    wrap: 'border-cyan-300 dark:border-cyan-500/40 bg-cyan-50/30 dark:bg-slate-950',
    bar: 'bg-cyan-100/80 dark:bg-cyan-950/50 border-cyan-200 dark:border-cyan-500/30',
    title: 'text-cyan-800 dark:text-cyan-300',
    Icon: Terminal,
  },
  fix: {
    wrap: 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/30 dark:bg-slate-950',
    bar: 'bg-emerald-100/80 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-500/30',
    title: 'text-emerald-800 dark:text-emerald-300',
    Icon: CheckCircle2,
  },
};

/**
 * Clean Light/Dark code viewer with preserved multi-line indentation
 * (`whitespace-pre overflow-x-auto font-mono`), semantic header variant, and Copy button.
 */
export const SolutionCodeBlock = ({
  code = '',
  section = '',
  labelOverride = '',
  variant = 'default',
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const detected = detectLabel(code, section);
  const isCode = detected.isCode || Boolean(labelOverride);
  const label = labelOverride || detected.label;
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.default;
  const HeaderIcon = style.Icon;

  const handleCopy = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const el = document.createElement('textarea');
        el.value = code;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in restricted browser contexts; silently ignore.
    }
  };

  if (!isCode) {
    return (
      <div className="rounded-lg border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/60 dark:bg-slate-950 p-3 text-slate-800 dark:text-indigo-100">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 mb-1">
          <BookOpen className="w-3.5 h-3.5" />
          <span>{label}</span>
        </div>
        <p className="text-xs leading-relaxed">{code}</p>
      </div>
    );
  }

  return (
    <div className={`rounded-lg overflow-hidden border shadow-sm ${style.wrap}`}>
      <div className={`flex items-center justify-between px-3 py-2 border-b ${style.bar}`}>
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${style.title}`}>
          <HeaderIcon className="w-3.5 h-3.5" />
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Code copied' : `Copy ${label}`}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer border ${
            copied
              ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:border-indigo-500'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy Code
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 text-xs leading-relaxed font-mono whitespace-pre overflow-x-auto text-slate-900 dark:text-indigo-100">
        <code>{code}</code>
      </pre>
    </div>
  );
};
