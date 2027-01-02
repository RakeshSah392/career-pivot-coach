import React from 'react';
import { Sun, Moon, Monitor, Settings, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Card, Badge } from '../components/UI.jsx';

/**
 * SettingsPage — manages appearance (Dark / Light / System) and workspace preferences.
 */
export const SettingsPage = () => {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { email, isEmailVerified, candidate } = useAuth();

  const themeOptions = [
    {
      id: 'dark',
      label: 'Dark Mode',
      description: 'Low-glare slate theme ideal for late-night coding and focus.',
      icon: Moon,
    },
    {
      id: 'light',
      label: 'Light Mode',
      description: 'Bright, high-contrast layout ideal for daylight reading.',
      icon: Sun,
    },
    {
      id: 'system',
      label: 'System Default',
      description: 'Automatically matches your OS appearance setting.',
      icon: Monitor,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto py-4 space-y-6 animate-fade-in-up">
      <div className="pb-4 border-b border-slate-200/75 dark:border-white/[0.08]">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-indigo-500" /> Workspace Settings &amp; Theme
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Customize your visual theme and inspect account verification status.
        </p>
      </div>

      {/* Appearance Selector */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Appearance</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose Dark, Light, or automatically follow your device theme.
            </p>
          </div>
          <Badge variant="primary">Active: {resolvedTheme}</Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const selected = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  selected
                    ? 'border-[#7958F5] dark:border-[#00E5E5] bg-gradient-to-br from-[#00E5E5]/10 via-[#269BFF]/10 to-[#E000E8]/10 ring-1 ring-[#7958F5]/30 dark:ring-[#00E5E5]/30'
                    : 'border-slate-900/10 dark:border-white/[0.1] bg-white/60 dark:bg-white/[0.03] hover:border-[#477CFF]/50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      selected
                        ? 'liquid-gradient-btn text-white'
                        : 'bg-slate-900/[0.06] dark:bg-white/[0.08] text-slate-600 dark:text-[#b4b7c7]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  {selected && <CheckCircle2 className="w-4 h-4 text-indigo-500" />}
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {opt.label}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Account Summary */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Account Status</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 block mb-0.5">Email</span>
            <span className="font-medium text-slate-900 dark:text-slate-200">{email || '—'}</span>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 block mb-0.5">Verification</span>
            <Badge variant={isEmailVerified ? 'success' : 'warning'}>
              {isEmailVerified ? 'Verified' : 'Pending Verification'}
            </Badge>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 block mb-0.5">Active Target Role</span>
            <span className="font-medium text-slate-900 dark:text-slate-200">
              {candidate?.targetRole || 'Not set'}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 block mb-0.5">Resume Status</span>
            <span className="font-medium text-slate-900 dark:text-slate-200">
              {candidate?.resume?.originalName || 'No resume uploaded'}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
};
