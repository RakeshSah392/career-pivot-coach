import React, { useState, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Search,
  Layers,
  User,
  FileText,
  BarChart2,
  Map,
  MessageSquare,
  Settings,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Clock,
  FileCheck,
  Gauge,
  Code2,
  Lightbulb,
  Briefcase,
  Gamepad2,
  TrendingUp,
  Wifi,
  WifiOff,
  RefreshCw,
  CreditCard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNetworkStatus } from '../offline/useNetworkStatus.js';
import { prefetchRoute } from '../utils/routePrefetch.js';

/**
 * WhatsApp Web–style left pipeline sidebar.
 * Features:
 *  - Live search across sections
 *  - Status filter pills (All / Active / Soon)
 *  - 3 collapsible pipeline groups matching the Master Roadmap
 *  - Live completion state for Profile & Resume
 */
export const PipelineSidebar = ({ onSelectItem }) => {
  const { candidate } = useAuth();
  const { isOnline, pendingCount, syncing } = useNetworkStatus();
  const location = useLocation();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'ready' | 'soon'
  const [openGroups, setOpenGroups] = useState({
    foundation: true,
    learn: true,
    hired: true,
  });

  const hasProfile = Boolean(candidate?.fullName);
  const hasResume = Boolean(candidate?.resume?.extractedText);

  const groups = useMemo(
    () => [
      {
        id: 'foundation',
        label: 'Build Your Foundation',
        items: [
          {
            title: 'Dashboard',
            subtitle: 'Overview & readiness metrics',
            path: '/dashboard',
            icon: Layers,
            status: 'ready',
            badge: 'Live',
          },
          {
            title: 'Profile Setup',
            subtitle: candidate?.targetRole || 'Set your target pivot role',
            path: '/profile',
            icon: User,
            status: 'ready',
            badge: hasProfile ? 'Done' : 'Pending',
            completed: hasProfile,
          },
          {
            title: 'Resume Upload & Parse',
            subtitle: hasResume
              ? `${candidate.resume.parsedMeta?.wordCount || 0} words parsed`
              : 'PDF or TXT in RAM',
            path: '/resume',
            icon: FileText,
            status: 'ready',
            badge: hasResume ? 'Done' : 'Required',
            completed: hasResume,
          },
          {
            title: 'Resume Advisor',
            subtitle: 'Section-wise JD keyword advice',
            path: '/ats',
            icon: FileCheck,
            status: 'ready',
            badge: 'Live',
          },
          {
            title: 'ATS Score Checker',
            subtitle: 'Compare ATS scores across resumes',
            path: '/ats-checker',
            icon: Gauge,
            status: 'ready',
            badge: 'New',
          },
        ],
      },
      {
        id: 'learn',
        label: 'Learn & Practice',
        items: [
          {
            title: 'Skill Gap Analysis',
            subtitle: 'Resume evidence vs. job description',
            path: '/analysis',
            icon: BarChart2,
            status: 'ready',
            badge: 'Live',
          },
          {
            title: 'Learning Roadmap',
            subtitle: 'Weekly milestones & free resources',
            path: '/roadmap',
            icon: Map,
            status: 'ready',
            badge: 'Live',
          },
          {
            title: 'DSA Lab & Tech Stacks',
            subtitle: '1,150 DSA + 12×500+ stack Qs',
            path: '/dsa',
            icon: Code2,
            status: 'ready',
            badge: 'Live',
          },
          {
            title: 'Brain-Break Games',
            subtitle: 'Short games after each section',
            path: '/games',
            icon: Gamepad2,
            status: 'ready',
            badge: 'Live',
          },
        ],
      },
      {
        id: 'hired',
        label: 'Get Hired',
        items: [
          {
            title: 'Interview Tips',
            subtitle: 'Field-specific prep & outreach',
            path: '/tips',
            icon: Lightbulb,
            status: 'ready',
            badge: 'Live',
          },
          {
            title: 'Mock Interviews',
            subtitle: 'Technical & STAR rubric scoring',
            path: '/interviews',
            icon: MessageSquare,
            status: 'ready',
            badge: 'Live',
          },
          {
            title: 'Job Tracker',
            subtitle: 'Saved → Applied → Interview → Offer',
            path: '/tracker',
            icon: Briefcase,
            status: 'ready',
            badge: 'Live',
          },
          {
            title: 'Proof Analytics',
            subtitle: 'Before vs. After measured lifts',
            path: '/analytics',
            icon: TrendingUp,
            status: 'ready',
            badge: 'Live',
          },
          {
            title: 'Upgrade to Pro',
            subtitle: 'Razorpay billing & Pro status',
            path: '/pricing',
            icon: CreditCard,
            status: 'ready',
            badge: 'Pro',
          },
          {
            title: 'Settings & Theme',
            subtitle: 'Dark / Light / System mode',
            path: '/settings',
            icon: Settings,
            status: 'ready',
            badge: 'Live',
          },
        ],
      },
    ],
    [candidate, hasProfile, hasResume]
  );

  const toggleGroup = (id) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const normalizedQuery = query.trim().toLowerCase();

  return (
    <aside className="relative z-10 flex flex-col h-full w-full md:w-80 lg:w-[340px] shrink-0 bg-white/78 dark:bg-[#101014]/84 backdrop-blur-xl border-r border-slate-900/8 dark:border-white/[0.1]">
      {/* Sidebar Header */}
      <div className="px-4 pt-4 pb-3 border-b border-slate-900/8 dark:border-white/[0.1] space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#080808] dark:text-white tracking-tight">
              Career Pivot <span className="liquid-gradient-text">Pipeline</span>
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {candidate?.targetRole || 'All-in-one transition workspace'}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
              syncing
                ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20'
                : isOnline
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/30'
            }`}
            title={
              syncing
                ? 'Syncing queued offline changes...'
                : isOnline
                ? 'Online — all changes syncing'
                : 'Offline — saved locally & queued for auto-sync'
            }
          >
            {syncing ? (
              <RefreshCw className="w-3 h-3 animate-spin" />
            ) : isOnline ? (
              <Wifi className="w-3 h-3" />
            ) : (
              <WifiOff className="w-3 h-3" />
            )}
            {syncing
              ? 'Syncing...'
              : isOnline
              ? pendingCount > 0
                ? `${pendingCount} queued`
                : 'Online'
              : `Offline${pendingCount > 0 ? ` (${pendingCount})` : ''}`}
          </span>
        </div>

        {/* Search Input (WhatsApp-style) */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pipeline sections..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'done', label: 'Done' },
            { id: 'pending', label: 'Pending' },
          ].map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setFilter(chip.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                filter === chip.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Pipeline List */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-3">
        {groups.map((group) => {
          const filteredItems = group.items.filter((item) => {
            const matchesFilter =
              filter === 'all' ||
              (filter === 'done' && Boolean(item.completed)) ||
              (filter === 'pending' && !item.completed);
            const matchesQuery =
              !normalizedQuery ||
              item.title.toLowerCase().includes(normalizedQuery) ||
              item.subtitle.toLowerCase().includes(normalizedQuery);
            return matchesFilter && matchesQuery;
          });

          if (filteredItems.length === 0) return null;
          const isOpen = openGroups[group.id] || Boolean(normalizedQuery);

          return (
            <div key={group.id}>
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                className="w-full flex items-center justify-between px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <span>{group.label}</span>
                {isOpen ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
              </button>

              {isOpen && (
                <div className="space-y-1 mt-1">
                  {filteredItems.map((item) => {
                    const Icon = item.icon;
                    const active = location.pathname === item.path;
                    const isSoon = item.status === 'soon';

                    const content = (
                      <div
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                          active
                            ? 'bg-gradient-to-r from-[#00E5E5]/12 via-[#269BFF]/12 to-[#E000E8]/12 border border-[#7958F5]/35 dark:border-[#00E5E5]/35 shadow-sm'
                            : isSoon
                            ? 'opacity-65 hover:opacity-90 border border-transparent hover:bg-slate-100/70 dark:hover:bg-white/[0.04]'
                            : 'border border-transparent hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05]'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center transition-all ${
                            active
                              ? 'liquid-gradient-btn text-white shadow-sm'
                              : item.completed
                              ? 'bg-[#00D9D5]/15 text-[#007a78] dark:text-[#00E5E5]'
                              : 'bg-slate-900/[0.06] dark:bg-white/[0.08] text-slate-600 dark:text-[#b4b7c7]'
                          }`}
                        >
                          <Icon className="w-4.5 h-4.5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-sm font-semibold truncate ${
                                active
                                  ? 'text-[#080808] dark:text-white'
                                  : 'text-[#080808]/90 dark:text-[#F3F4F8]'
                              }`}
                            >
                              {item.title}
                            </span>
                            {item.completed ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#00D9D5] shrink-0" />
                            ) : isSoon ? (
                              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 shrink-0">
                                {item.badge}
                              </span>
                            ) : (
                              <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                    );

                    if (isSoon) {
                      return (
                        <div
                          key={item.path}
                          title={`Coming in ${item.badge} of the roadmap`}
                          className="cursor-not-allowed"
                        >
                          {content}
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => onSelectItem?.()}
                        onMouseEnter={() => prefetchRoute(item.path)}
                        onFocus={() => prefetchRoute(item.path)}
                        className="block"
                      >
                        {content}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};
