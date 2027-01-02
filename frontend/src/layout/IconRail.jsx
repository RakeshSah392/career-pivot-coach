import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Compass,
  Layers,
  Settings,
  Sun,
  Moon,
  Monitor,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Slim far-left icon rail (similar to WhatsApp Web's leftmost strip).
 * Houses workspace toggle, quick jumps, Dark/Light/System theme switcher,
 * profile avatar, and logout.
 */
export const IconRail = ({
  sidebarOpen,
  onToggleSidebar,
  isBackendHealthy,
  healthReason = '',
  onRetryHealth,
}) => {
  const location = useLocation();
  const { theme, cycleTheme } = useTheme();
  const { candidate, logout } = useAuth();

  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  const themeLabel =
    theme === 'dark'
      ? 'Theme: Dark (click for Light)'
      : theme === 'light'
      ? 'Theme: Light (click for System)'
      : 'Theme: System (click for Dark)';

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="relative z-10 hidden md:flex flex-col items-center justify-between w-14 shrink-0 py-3 bg-white/78 dark:bg-[#080808]/86 backdrop-blur-xl border-r border-slate-900/8 dark:border-white/[0.1] select-none">
      {/* Top Icons */}
      <div className="flex flex-col items-center gap-2">
        <Link
          to="/"
          title="Career Pivot Coach — Home"
          className="w-9 h-9 rounded-xl liquid-gradient-btn flex items-center justify-center text-white shadow-md shadow-[#7958F5]/30 hover:scale-105 transition-transform mb-2"
        >
          <Compass className="w-5 h-5" />
        </Link>

        <button
          type="button"
          onClick={onToggleSidebar}
          title={sidebarOpen ? 'Collapse pipeline sidebar' : 'Expand pipeline sidebar'}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/[0.08] hover:text-[#080808] dark:hover:text-white transition-colors cursor-pointer"
        >
          {sidebarOpen ? (
            <PanelLeftClose className="w-4.5 h-4.5" />
          ) : (
            <PanelLeftOpen className="w-4.5 h-4.5" />
          )}
        </button>

        <Link
          to="/dashboard"
          title="Dashboard Overview"
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
            isActive('/dashboard')
              ? 'liquid-gradient-btn text-white shadow-sm shadow-[#269BFF]/30'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/[0.08] hover:text-[#080808] dark:hover:text-white'
          }`}
        >
          <Layers className="w-4.5 h-4.5" />
        </Link>
      </div>

      {/* Bottom Utility Icons */}
      <div className="flex flex-col items-center gap-2">
        {/* Backend API health indicator dot (click to retry) */}
        <button
          type="button"
          onClick={onRetryHealth}
          title={
            healthReason ||
            (isBackendHealthy
              ? 'Backend API & Database connected (click to re-check)'
              : 'Backend server unreachable (click to retry)')
          }
          className="w-9 h-6 flex items-center justify-center rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              isBackendHealthy ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]' : 'bg-rose-500'
            }`}
          />
        </button>

        <button
          type="button"
          onClick={cycleTheme}
          title={themeLabel}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors cursor-pointer"
        >
          <ThemeIcon className="w-4.5 h-4.5" />
        </button>

        <Link
          to="/settings"
          title="Settings & Theme"
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
            isActive('/settings')
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Settings className="w-4.5 h-4.5" />
        </Link>

        <Link
          to="/profile"
          title={candidate?.fullName || 'Candidate Profile'}
          className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 border border-indigo-300 dark:border-indigo-700/60 flex items-center justify-center text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:border-indigo-500 transition-colors mt-1"
        >
          {candidate?.fullName?.[0]?.toUpperCase() || 'C'}
        </Link>

        <button
          type="button"
          onClick={logout}
          title="Log out"
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
