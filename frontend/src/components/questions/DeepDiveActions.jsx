import React, { useState, useRef, useEffect } from 'react';
import { BookOpen, Sparkles, Search, Copy, Check, ExternalLink } from 'lucide-react';
import { getDeepDiveLinks } from '../../utils/deepDiveLinks.js';

/**
 * DeepDiveActions
 *
 * Universal 1-click "Get Detailed Answer" strip rendered on every question:
 * - Official Reference Docs (stack-matched)
 * - Ask ChatGPT (pre-filled beginner + deep technical prompt)
 * - Ask Perplexity (cited web sources)
 * - Copy Prompt (for Claude, Gemini, Cursor, etc.)
 */
export const DeepDiveActions = ({ question, stackLabel = '' }) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const links = getDeepDiveLinks(question, stackLabel);

  const handleCopyPrompt = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(links.promptText);
      }
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/80 dark:border-slate-800/80 text-[11px]">
      <span className="font-semibold text-slate-500 dark:text-slate-400 mr-1">
        Need deeper detail?
      </span>

      <a
        href={links.officialDocsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold border bg-slate-50 text-slate-700 border-slate-300 hover:border-indigo-500 hover:text-indigo-700 dark:bg-slate-950 dark:text-slate-200 dark:border-slate-700 dark:hover:border-indigo-400 transition-colors"
      >
        <BookOpen className="w-3 h-3" />
        {links.officialDocsLabel}
        <ExternalLink className="w-2.5 h-2.5 opacity-70" />
      </a>

      <a
        href={links.chatgptUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold border bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/40 dark:hover:bg-emerald-500/20 transition-colors"
      >
        <Sparkles className="w-3 h-3" />
        Ask ChatGPT
        <ExternalLink className="w-2.5 h-2.5 opacity-70" />
      </a>

      <a
        href={links.perplexityUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold border bg-sky-50 text-sky-800 border-sky-300 hover:bg-sky-100 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/40 dark:hover:bg-sky-500/20 transition-colors"
      >
        <Search className="w-3 h-3" />
        Ask Perplexity
        <ExternalLink className="w-2.5 h-2.5 opacity-70" />
      </a>

      <button
        type="button"
        onClick={handleCopyPrompt}
        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg font-medium border bg-white text-slate-600 border-slate-300 hover:border-indigo-500 hover:text-slate-900 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700 dark:hover:text-white transition-colors cursor-pointer"
        title="Copy pre-built prompt for Gemini, Claude, or any AI tool"
      >
        {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
        {copied ? 'Prompt Copied!' : 'Copy AI Prompt'}
      </button>
    </div>
  );
};
