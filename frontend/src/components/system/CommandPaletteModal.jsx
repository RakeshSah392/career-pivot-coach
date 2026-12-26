import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Cpu, Sun, RefreshCw, X } from 'lucide-react';

const WORKSPACE_COMMANDS = [
  { id: 'nav-dashboard', label: 'Dashboard Overview', category: 'Navigate', path: '/dashboard' },
  { id: 'nav-profile', label: 'Candidate Profile Setup', category: 'Navigate', path: '/profile' },
  { id: 'nav-resume', label: 'Resume Intelligence & Upload', category: 'Navigate', path: '/resume' },
  { id: 'nav-ats', label: 'Section-Wise Resume Advisor', category: 'Navigate', path: '/ats' },
  { id: 'nav-ats-score', label: 'ATS Score Checker', category: 'Navigate', path: '/ats-score' },
  { id: 'nav-analysis', label: 'Skill Gap Analysis', category: 'Navigate', path: '/analysis' },
  { id: 'nav-roadmap', label: 'Learning Roadmap & Projects', category: 'Navigate', path: '/roadmap' },
  { id: 'nav-dsa', label: 'DSA Lab & Top 250 Qs', category: 'Navigate', path: '/dsa' },
  { id: 'nav-games', label: 'Brain-Break Mini-Games', category: 'Navigate', path: '/games' },
  { id: 'nav-tips', label: 'Interview Tips & Outreach', category: 'Navigate', path: '/tips' },
  { id: 'nav-interviews', label: 'Mock Interview Studio', category: 'Navigate', path: '/interviews' },
  { id: 'nav-tracker', label: 'Job Application Tracker', category: 'Navigate', path: '/tracker' },
  { id: 'nav-analytics', label: 'Before / After Proof Analytics', category: 'Navigate', path: '/analytics' },
  { id: 'nav-settings', label: 'Settings & Theme', category: 'Navigate', path: '/settings' },
];

/**
 * Ctrl+K / Cmd+K Quick Command Palette for instant workspace navigation and actions.
 */
export const CommandPaletteModal = ({
  isOpen,
  onClose,
  onOpenTelemetry,
  onCycleTheme,
  onRetryHealth,
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  const items = useMemo(() => {
    const actions = [
      { id: 'act-telemetry', label: 'Open Live AI Telemetry & RAG Metrics', category: 'Action', icon: Cpu, run: onOpenTelemetry },
      { id: 'act-theme', label: 'Cycle Light / Dark / System Theme', category: 'Action', icon: Sun, run: onCycleTheme },
      { id: 'act-health', label: 'Re-check Backend API & DB Health', category: 'Action', icon: RefreshCw, run: onRetryHealth },
    ];
    const all = [...WORKSPACE_COMMANDS, ...actions];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.path && item.path.toLowerCase().includes(q))
    );
  }, [query, onOpenTelemetry, onCycleTheme, onRetryHealth]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const executeItem = (item) => {
    if (!item) return;
    if (item.path) {
      navigate(item.path);
    } else if (item.run) {
      item.run();
    }
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      executeItem(items[activeIndex]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to any page or action (e.g., ATS, DSA, Telemetry)..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
          {items.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No matching pages or actions found.
            </div>
          ) : (
            items.map((item, idx) => {
              const Icon = item.icon || ArrowRight;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => executeItem(item)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span className="font-medium truncate">{item.label}</span>
                  </div>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-mono shrink-0 ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {item.path || item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
