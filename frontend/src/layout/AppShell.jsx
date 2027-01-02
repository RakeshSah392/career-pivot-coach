import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, X, Sun, Moon, Monitor, Activity, ShieldAlert, RefreshCw, Cpu, Search } from 'lucide-react';
import { IconRail } from './IconRail.jsx';
import { PipelineSidebar } from './PipelineSidebar.jsx';
import { SiteAssistantWidget } from '../components/chat/SiteAssistantWidget.jsx';
import { AiObservabilityModal } from '../components/system/AiObservabilityModal.jsx';
import { CommandPaletteModal } from '../components/system/CommandPaletteModal.jsx';
import { LiquidBackdrop } from '../components/LiquidBackdrop.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { systemApi } from '../api/client.js';

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard Overview',
  '/profile': 'Candidate Profile',
  '/resume': 'Resume Intelligence',
  '/ats': 'Section-Wise Resume Advisor',
  '/ats-checker': 'ATS Score Checker',
  '/analysis': 'Skill Gap Analysis',
  '/roadmap': 'Learning Roadmap & Projects',
  '/dsa': 'DSA Lab & Tech Stack Dashboards',
  '/games': 'Brain-Break Mini-Games',
  '/tips': 'Interview Tips & Outreach',
  '/interviews': 'Mock Interview Studio',
  '/tracker': 'Job Application Tracker',
  '/analytics': 'Before / After Proof Analytics',
    '/pricing': 'Upgrade to Pro',
  '/settings': 'Settings & Theme',
};

/**
 * AppShell — WhatsApp Web–inspired split layout for authenticated routes.
 * Desktop: IconRail | PipelineSidebar | Scrollable Workspace Content
 * Mobile:  Drawer toggle for PipelineSidebar + full-width content pane
 */
export const AppShell = ({ children }) => {
  const location = useLocation();
  const { theme, cycleTheme } = useTheme();
  const { isEmailVerified } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [aiObsOpen, setAiObsOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const [healthState, setHealthState] = useState({
    healthy: true,
    reason: 'Backend API & MongoDB connected',
    checking: false,
  });

  const checkStatus = useCallback(async () => {
    setHealthState((prev) => ({ ...prev, checking: true }));
    try {
      const res = await systemApi.getHealth();
      const dbStatus = res?.database?.status || 'unknown';
      if (res?.success && dbStatus === 'connected') {
        setHealthState({
          healthy: true,
          reason: 'Backend API & Database connected (click to re-check)',
          checking: false,
        });
      } else {
        setHealthState({
          healthy: false,
          reason: `Database ${dbStatus} — verify MongoDB connection (click to retry)`,
          checking: false,
        });
      }
    } catch (err) {
      const dbFromBody = err?.data?.database?.status;
      setHealthState({
        healthy: false,
        reason: dbFromBody
          ? `Database ${dbFromBody} — check MongoDB connection (click to retry)`
          : 'Backend server unreachable on port 5000 (click to retry)',
        checking: false,
      });
    }
  }, []);

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, [checkStatus]);

  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  const pageTitle = ROUTE_TITLES[location.pathname] || 'Career Pivot Coach';

  return (
    <div className="relative flex h-screen w-full overflow-hidden liquid-backdrop text-[#080808] dark:text-white">
      <LiquidBackdrop variant="app" />
      {/* Far-left Icon Rail (desktop) */}
      <IconRail
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        isBackendHealthy={healthState.healthy}
        healthReason={healthState.reason}
        onRetryHealth={checkStatus}
      />

      {/* Left Pipeline Sidebar (desktop collapsible) */}
      {sidebarOpen && (
        <div className="hidden md:flex h-full">
          <PipelineSidebar />
        </div>
      )}

      {/* Mobile Pipeline Drawer */}
      {mobileListOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileListOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] shadow-2xl">
            <PipelineSidebar onSelectItem={() => setMobileListOpen(false)} />
            <button
              type="button"
              aria-label="Close pipeline menu"
              onClick={() => setMobileListOpen(false)}
              className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Right Main Content Pane */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Sticky Pane Header */}
        <header className="h-14 shrink-0 px-4 sm:px-6 flex items-center justify-between bg-white/75 dark:bg-[#080808]/78 backdrop-blur-xl border-b border-slate-900/8 dark:border-white/[0.1] transition-colors duration-200">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open pipeline sidebar"
              onClick={() => setMobileListOpen(true)}
              className="md:hidden p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/[0.08] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-sm sm:text-base font-bold tracking-tight text-[#080808] dark:text-white truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              title="Quick Command Palette (Ctrl+K / Cmd+K)"
              className="hidden lg:inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-500 transition-colors cursor-pointer"
            >
              <Search className="w-3 h-3" />
              <span>Quick Jump</span>
              <kbd className="px-1.5 py-0.5 text-[9px] rounded bg-slate-200/80 dark:bg-slate-800 font-mono">
                Ctrl K
              </kbd>
            </button>
            {!isEmailVerified && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400">
                <ShieldAlert className="w-3 h-3" /> Verify Email
              </span>
            )}
            <button
              type="button"
              onClick={() => setAiObsOpen(true)}
              title="Inspect live AI providers, cache hit rate, latency & RAG telemetry"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 transition-colors cursor-pointer"
            >
              <Cpu className="w-3 h-3" />
              AI Telemetry
            </button>
            <button
              type="button"
              onClick={checkStatus}
              disabled={healthState.checking}
              title={healthState.reason}
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer disabled:opacity-70 ${
                healthState.healthy
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20'
              }`}
            >
              {healthState.checking ? (
                <RefreshCw className="w-3 h-3 animate-spin" />
              ) : (
                <Activity className="w-3 h-3" />
              )}
              {healthState.checking
                ? 'Checking...'
                : healthState.healthy
                ? 'API Active'
                : healthState.reason.startsWith('Database')
                ? 'DB Disconnected'
                : 'API Offline — Retry'}
            </button>
            <button
              type="button"
              onClick={cycleTheme}
              title={`Switch theme (current: ${theme})`}
              aria-label={`Switch theme (current: ${theme})`}
              className="btn-tactile p-2 rounded-lg border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#111113] text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06] cursor-pointer"
            >
              <ThemeIcon className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
          <div key={location.pathname} className="route-enter max-w-7xl mx-auto min-w-0">
            {children}
          </div>
        </main>
      </div>

      {/* Floating Site-Aware RAG Assistant */}
      <SiteAssistantWidget />

      {/* Live AI Systems & RAG Observability Modal */}
      <AiObservabilityModal isOpen={aiObsOpen} onClose={() => setAiObsOpen(false)} />

      {/* Ctrl+K / Cmd+K Quick Command Palette */}
      <CommandPaletteModal
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onOpenTelemetry={() => setAiObsOpen(true)}
        onCycleTheme={cycleTheme}
        onRetryHealth={checkStatus}
      />
    </div>
  );
};
