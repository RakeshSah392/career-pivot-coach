import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  BookOpen,
  Search,
  ExternalLink,
  PlayCircle,
  CheckCircle2,
  Bookmark,
  RotateCcw,
  Eye,
  Gauge,
  Layers,
  AlertTriangle,
  PenLine,
} from 'lucide-react';
import {
  DSA_TIERS,
  BIG_O_TABLE,
  CONSTRAINT_GUIDE,
  SPACE_COMPLEXITY_TIPS,
  SOLVING_PATTERNS,
  loadDsaTier,
} from '../../data/dsaTiers/index.js';
import { Card, Button, Badge, ProgressBar, LoadingSpinner } from '../UI.jsx';
import { SolutionCodeBlock } from './SolutionCodeBlock.jsx';
import { PracticeCardWorkspace } from './PracticeCardWorkspace.jsx';
import { PaginationBar } from './PaginationBar.jsx';
import { DeepDiveActions } from './DeepDiveActions.jsx';

/**
 * TieredDsaLab
 *
 * Interactive 3-tier DSA Mastery workspace:
 * - Prerequisites & Solving Patterns (Big-O table, constraint chart, 13 multi-line templates)
 * - Beginner (250) | Intermediate (400) | Senior / Staff (500)
 * Lazy-loaded per tier with real pagination, debounced search, and inline write/voice practice.
 */
export const TieredDsaLab = ({ progressMap = {}, onUpdateProgress }) => {
  const [activeTab, setActiveTab] = useState('prereqs'); // 'prereqs' | 'beginner' | 'intermediate' | 'senior'
  const [problems, setProblems] = useState([]);
  const [loadingTier, setLoadingTier] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [patternFilter, setPatternFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [revealedIdeas, setRevealedIdeas] = useState({});
  const [practicingId, setPracticingId] = useState('');
  const [expandedPattern, setExpandedPattern] = useState(SOLVING_PATTERNS[0]?.id || '');
  const listTopRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 150);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    if (activeTab === 'prereqs') return;
    let cancelled = false;
    setLoadingTier(true);
    setPatternFilter('All');
    setDifficultyFilter('All');
    setStatusFilter('All');
    setSearchInput('');
    setSearch('');
    setPage(1);
    setPracticingId('');

    loadDsaTier(activeTab)
      .then((list) => {
        if (!cancelled) setProblems(list);
      })
      .finally(() => {
        if (!cancelled) setLoadingTier(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  const activeTierMeta = DSA_TIERS.find((t) => t.key === activeTab) || null;

  const patternOptions = useMemo(() => {
    const counts = new Map();
    for (const p of problems) {
      counts.set(p.pattern, (counts.get(p.pattern) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [problems]);

  const tierStats = useMemo(() => {
    let solved = 0;
    let revisit = 0;
    let easy = 0;
    let medium = 0;
    let hard = 0;
    for (const p of problems) {
      const st = progressMap[p.id]?.status;
      if (st === 'solved') solved++;
      if (st === 'revisit') revisit++;
      if (p.difficulty === 'Easy') easy++;
      else if (p.difficulty === 'Hard') hard++;
      else medium++;
    }
    return { solved, revisit, easy, medium, hard, total: problems.length };
  }, [problems, progressMap]);

  const filteredProblems = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      if (patternFilter !== 'All' && p.pattern !== patternFilter) return false;
      const st = progressMap[p.id];
      if (statusFilter === 'Solved' && st?.status !== 'solved') return false;
      if (statusFilter === 'Revisit' && st?.status !== 'revisit') return false;
      if (statusFilter === 'Bookmarked' && !st?.bookmarked) return false;
      if (statusFilter === 'Unsolved' && st?.status === 'solved') return false;
      if (needle) {
        return (
          p.title.toLowerCase().includes(needle) ||
          p.pattern.toLowerCase().includes(needle) ||
          p.keyIdea.toLowerCase().includes(needle)
        );
      }
      return true;
    });
  }, [problems, search, difficultyFilter, patternFilter, statusFilter, progressMap]);

  const totalPages = Math.max(1, Math.ceil(filteredProblems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const shownProblems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredProblems.slice(start, start + pageSize);
  }, [filteredProblems, safePage, pageSize]);

  const scrollToListTop = useCallback(() => {
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handlePageChange = useCallback(
    (nextPage) => {
      setPage(nextPage);
      scrollToListTop();
    },
    [scrollToListTop]
  );

  const handleJumpRelative = useCallback(
    (globalIdx, delta) => {
      const targetIdx = globalIdx + delta;
      if (targetIdx < 0 || targetIdx >= filteredProblems.length) return;
      const target = filteredProblems[targetIdx];
      setPage(Math.floor(targetIdx / pageSize) + 1);
      setPracticingId(target.id);
      scrollToListTop();
    },
    [filteredProblems, pageSize, scrollToListTop]
  );

  const toggleIdea = (id) => {
    setRevealedIdeas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation: Prerequisites + 3 Tiers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('prereqs')}
          className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
            activeTab === 'prereqs'
              ? 'bg-amber-50 border-amber-400 shadow-sm dark:bg-amber-500/15 dark:border-amber-500'
              : 'bg-white border-slate-200 hover:border-amber-400 dark:bg-slate-900 dark:border-slate-800 dark:hover:border-amber-500/50'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <span className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 shrink-0" /> Prerequisites
            </span>
            <Badge variant="warning" className="whitespace-nowrap shrink-0">Start Here</Badge>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">
            Big-O table, constraint rules, &amp; {SOLVING_PATTERNS.length} solving templates.
          </p>
        </button>

        {DSA_TIERS.map((tier) => {
          const active = activeTab === tier.key;
          const activeClass =
            tier.accent === 'emerald'
              ? 'bg-emerald-50 border-emerald-500 dark:bg-emerald-500/15 dark:border-emerald-500'
              : tier.accent === 'purple'
              ? 'bg-purple-50 border-purple-500 dark:bg-purple-500/15 dark:border-purple-500'
              : 'bg-indigo-50 border-indigo-500 dark:bg-indigo-500/15 dark:border-indigo-500';
          const badgeVariant =
            tier.accent === 'emerald' ? 'success' : tier.accent === 'purple' ? 'purple' : 'primary';

          return (
            <button
              key={tier.key}
              type="button"
              onClick={() => setActiveTab(tier.key)}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                active
                  ? `${activeClass} shadow-sm`
                  : 'bg-white border-slate-200 hover:border-indigo-400 dark:bg-slate-900 dark:border-slate-800 dark:hover:border-indigo-500/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {tier.label}
                </span>
                <Badge variant={badgeVariant}>{tier.targetCount} Qs</Badge>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                {tier.badge}
              </p>
            </button>
          );
        })}
      </div>

      {/* ─── PREREQUISITES & APPROACHES VIEW ────────────────────────────── */}
      {activeTab === 'prereqs' && (
        <div className="space-y-6">
          {/* Big-O Time Complexity Table */}
          <Card className="border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 mb-3">
              <Gauge className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Time Complexity (Big-O) Cheat Sheet — From Fastest to Slowest
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-3">Big-O</th>
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Example</th>
                    <th className="py-2">Max Safe n</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {BIG_O_TABLE.map((row) => (
                    <tr key={row.complexity}>
                      <td className="py-2 pr-3 font-mono font-bold text-indigo-700 dark:text-indigo-300 whitespace-nowrap">
                        {row.complexity}
                      </td>
                      <td className="py-2 pr-3 font-semibold text-slate-800 dark:text-slate-200">
                        {row.name}
                      </td>
                      <td className="py-2 pr-3 text-slate-600 dark:text-slate-400">
                        {row.example}
                      </td>
                      <td className="py-2 font-mono text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                        {row.maxN}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Constraint Guide + Space Complexity Tips */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                Guess the Algorithm From Input Size (n)
              </h3>
              <div className="space-y-2 text-xs">
                {CONSTRAINT_GUIDE.map((item) => (
                  <div
                    key={item.constraint}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800"
                  >
                    <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300">
                      {item.constraint}
                    </span>
                    <span className="text-slate-700 dark:text-slate-300 sm:text-right">
                      {item.hint}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                Space Complexity Rules Interviewers Check
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {SPACE_COMPLEXITY_TIPS.map((tip, idx) => (
                  <li
                    key={tip.concept}
                    className="flex items-start gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800"
                  >
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">{idx + 1}.</span>
                    <span>
                      <strong className="text-slate-900 dark:text-white">{tip.concept}:</strong>{' '}
                      {tip.note}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* 13 Core Solving Patterns with Copyable Templates */}
          <Card className="border-indigo-200 dark:border-indigo-500/30">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  {SOLVING_PATTERNS.length} Core Solving Approaches &amp; Reusable Templates
                </h2>
              </div>
              <Button size="sm" variant="primary" onClick={() => setActiveTab('beginner')}>
                Start Beginner (250 Qs)
              </Button>
            </div>

            <div className="space-y-2.5">
              {SOLVING_PATTERNS.map((pat) => {
                const open = expandedPattern === pat.id;
                return (
                  <div
                    key={pat.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedPattern(open ? '' : pat.id)}
                      className="w-full text-left px-4 py-3 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-900/70 cursor-pointer"
                    >
                      <div>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {pat.name}
                        </span>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                          {pat.whenToUse}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Badge variant="success">Time: {pat.time}</Badge>
                        <Badge variant="neutral">Space: {pat.space}</Badge>
                      </div>
                    </button>

                    {open && (
                      <div className="px-4 pb-4 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                        <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-200">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                          <span>
                            <strong>Watch out:</strong> {pat.pitfall}
                          </span>
                        </div>
                        <SolutionCodeBlock code={pat.template} section="dsa_template" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* ─── TIERED PROBLEM LIST VIEW ───────────────────────────────────── */}
      {activeTab !== 'prereqs' && (
        <div className="space-y-4">
          {loadingTier ? (
            <LoadingSpinner label={`Loading ${activeTierMeta?.label || ''} DSA problem bank...`} size="md" />
          ) : (
            <>
              {/* Tier Summary Banner */}
              {activeTierMeta && (
                <Card className="border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/40 dark:bg-slate-900">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                          {activeTierMeta.label} DSA Track ({tierStats.total} Unique Problems)
                        </h2>
                        <Badge variant="success">Easy: {tierStats.easy}</Badge>
                        <Badge variant="warning">Medium: {tierStats.medium}</Badge>
                        <Badge variant="danger">Hard: {tierStats.hard}</Badge>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {activeTierMeta.description}
                      </p>
                    </div>
                    <div className="w-full md:w-44 shrink-0">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        <span>Progress</span>
                        <span>
                          {tierStats.solved}/{tierStats.total}
                        </span>
                      </div>
                      <ProgressBar
                        progress={tierStats.total ? Math.round((tierStats.solved / tierStats.total) * 100) : 0}
                        color="emerald"
                      />
                    </div>
                  </div>
                </Card>
              )}

              {/* Search & Filter Bar */}
              <div ref={listTopRef} className="grid grid-cols-1 md:grid-cols-12 gap-2.5 scroll-mt-4">
                <div className="relative md:col-span-5">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search problem title, pattern, or key idea..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <select
                  value={difficultyFilter}
                  onChange={(e) => {
                    setDifficultyFilter(e.target.value);
                    setPage(1);
                  }}
                  className="md:col-span-2 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="All">All Difficulties</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
                <select
                  value={patternFilter}
                  onChange={(e) => {
                    setPatternFilter(e.target.value);
                    setPage(1);
                  }}
                  className="md:col-span-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="All">All Patterns ({patternOptions.length})</option>
                  {patternOptions.map((opt) => (
                    <option key={opt.name} value={opt.name}>
                      {opt.name} ({opt.count})
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="md:col-span-2 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="All">All Status</option>
                  <option value="Unsolved">Unsolved</option>
                  <option value="Solved">Solved</option>
                  <option value="Revisit">Revisit</option>
                  <option value="Bookmarked">Bookmarked</option>
                </select>
              </div>

              <PaginationBar
                page={safePage}
                totalPages={totalPages}
                totalItems={filteredProblems.length}
                pageSize={pageSize}
                onPageChange={handlePageChange}
                onPageSizeChange={(nextSize) => {
                  setPageSize(nextSize);
                  setPage(1);
                }}
              />

              {/* Problem Cards */}
              <div className="space-y-2.5">
                {shownProblems.length === 0 ? (
                  <Card>
                    <p className="text-xs text-slate-600 dark:text-slate-400 text-center py-6">
                      No problems match your filters. Try resetting search or pattern.
                    </p>
                  </Card>
                ) : (
                  shownProblems.map((p, localIdx) => {
                    const globalIdx = (safePage - 1) * pageSize + localIdx;
                    const st = progressMap[p.id] || {};
                    const showIdea = !!revealedIdeas[p.id];
                    const practicing = practicingId === p.id;

                    return (
                      <div
                        key={p.id}
                        className={`p-3 rounded-xl border transition-colors ${
                          st.status === 'solved'
                            ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-500/35 dark:bg-emerald-500/5'
                            : st.status === 'revisit'
                            ? 'border-amber-300 bg-amber-50/50 dark:border-amber-500/35 dark:bg-amber-500/5'
                            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                                #{p.number}
                              </span>
                              <Badge
                                variant={
                                  p.difficulty === 'Easy'
                                    ? 'success'
                                    : p.difficulty === 'Hard'
                                    ? 'danger'
                                    : 'warning'
                                }
                              >
                                {p.difficulty}
                              </Badge>
                              <Badge variant="neutral">{p.pattern}</Badge>
                              {showIdea && (
                                <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-300">
                                  Time: {p.timeComplexity} · Space: {p.spaceComplexity}
                                </span>
                              )}
                            </div>
                            <h3 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                              {p.title}
                            </h3>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setPracticingId((prev) => (prev === p.id ? '' : p.id))}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                                practicing
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-indigo-50 text-indigo-700 border-indigo-300 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:border-indigo-500/40'
                              }`}
                            >
                              <PenLine className="w-3 h-3" />
                              {practicing ? 'Close' : 'Practice'}
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleIdea(p.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                                showIdea
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-indigo-500 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700'
                              }`}
                            >
                              <Eye className="w-3 h-3" />
                              {showIdea ? 'Hide Idea' : 'Key Idea'}
                            </button>

                            <a
                              href={p.practiceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={p.practiceLabel}
                              className="p-1.5 rounded-lg border bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100 dark:bg-amber-500/10 dark:border-amber-500/40 dark:text-amber-300"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>

                            <a
                              href={p.videoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Watch Explanation (YouTube)"
                              className="p-1.5 rounded-lg border bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:border-rose-500/40 dark:text-rose-300"
                            >
                              <PlayCircle className="w-3.5 h-3.5" />
                            </a>

                            <button
                              type="button"
                              onClick={() =>
                                onUpdateProgress(
                                  { id: p.id, section: `dsa_tier_${p.tier}` },
                                  { bookmarked: !st.bookmarked }
                                )
                              }
                              title="Bookmark"
                              className={`p-1.5 rounded-lg border cursor-pointer ${
                                st.bookmarked
                                  ? 'bg-purple-100 border-purple-400 text-purple-700 dark:bg-purple-500/20 dark:border-purple-500 dark:text-purple-300'
                                  : 'bg-white border-slate-300 text-slate-500 dark:bg-slate-950 dark:border-slate-700 dark:text-slate-400'
                              }`}
                            >
                              <Bookmark className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                onUpdateProgress(
                                  { id: p.id, section: `dsa_tier_${p.tier}` },
                                  { status: st.status === 'revisit' ? 'unseen' : 'revisit' }
                                )
                              }
                              title="Mark Revisit"
                              className={`p-1.5 rounded-lg border cursor-pointer ${
                                st.status === 'revisit'
                                  ? 'bg-amber-500 border-amber-500 text-slate-950'
                                  : 'bg-white border-slate-300 text-slate-600 dark:bg-slate-950 dark:border-slate-700 dark:text-slate-400'
                              }`}
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                onUpdateProgress(
                                  { id: p.id, section: `dsa_tier_${p.tier}` },
                                  { status: st.status === 'solved' ? 'unseen' : 'solved' }
                                )
                              }
                              title="Mark Solved"
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                                st.status === 'solved'
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'bg-white border-slate-300 text-slate-700 hover:border-emerald-500 dark:bg-slate-950 dark:border-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {st.status === 'solved' ? 'Solved' : 'Done'}
                            </button>
                          </div>
                        </div>

                        {practicing && (
                          <PracticeCardWorkspace
                            key={`dsa_practice_${p.id}`}
                            question={{
                              id: p.id,
                              section: 'pattern',
                              isDsaCode: true,
                              stack: `dsa_${p.tier}`,
                              answer: `${p.pattern} — ${p.keyIdea} (Time: ${p.timeComplexity}, Space: ${p.spaceComplexity})`,
                              explanation: `Expected complexity: Time ${p.timeComplexity}, Space ${p.spaceComplexity}.`,
                            }}
                            sectionLabel={p.pattern}
                            hasPrev={globalIdx > 0}
                            hasNext={globalIdx < filteredProblems.length - 1}
                            onPrev={() => handleJumpRelative(globalIdx, -1)}
                            onNext={() => handleJumpRelative(globalIdx, 1)}
                            onGraded={(_, ev) => {
                              if (ev.score >= 85 && st.status !== 'solved') {
                                onUpdateProgress(
                                  { id: p.id, section: `dsa_tier_${p.tier}` },
                                  { status: 'solved' }
                                );
                              }
                            }}
                          />
                        )}

                        {showIdea && !practicing && (
                          <div className="mt-2.5 pt-2.5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                            <strong className="text-indigo-700 dark:text-indigo-300">Approach: </strong>
                            {p.keyIdea}
                          </div>
                        )}

                        <div className="mt-2">
                          <DeepDiveActions
                            question={{ ...p, stack: 'dsa', prompt: `${p.pattern} problem` }}
                            stackLabel={`DSA (${p.tier})`}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <PaginationBar
                page={safePage}
                totalPages={totalPages}
                totalItems={filteredProblems.length}
                pageSize={pageSize}
                onPageChange={handlePageChange}
                onPageSizeChange={(nextSize) => {
                  setPageSize(nextSize);
                  setPage(1);
                }}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
};
