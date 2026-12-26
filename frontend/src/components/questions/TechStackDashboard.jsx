import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  ChevronLeft,
  Search,
  Eye,
  EyeOff,
  CheckCircle2,
  Bookmark,
  RotateCcw,
  Users,
  GitBranch,
  Terminal,
  Bug,
  Wrench,
  Brain,
  BookOpen,
  MessageSquare,
  Lightbulb,
  AlertCircle,
  PenLine,
  Maximize2,
  List,
} from 'lucide-react';
import {
  STACK_REGISTRY,
  STACK_SECTIONS,
  loadStackBank,
} from '../../data/stackWorkspaces/index.js';
import { Card, Button, Badge, ProgressBar, LoadingSpinner } from '../UI.jsx';
import { SolutionCodeBlock } from './SolutionCodeBlock.jsx';
import { PracticeCardWorkspace } from './PracticeCardWorkspace.jsx';
import { PaginationBar } from './PaginationBar.jsx';
import { DeepDiveActions } from './DeepDiveActions.jsx';

const SECTION_STYLE = {
  common: {
    icon: Users,
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  pattern: {
    icon: GitBranch,
    badge: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
  },
  predict_output: {
    icon: Terminal,
    badge: 'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30',
  },
  find_bug: {
    icon: Bug,
    badge: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  },
  fix_code: {
    icon: Wrench,
    badge: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  logical: {
    icon: Brain,
    badge: 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30',
  },
  theory: {
    icon: BookOpen,
    badge: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  },
};

const StackQuestionCard = React.memo(function StackQuestionCard({
  q,
  st,
  revealed,
  practicing,
  hasPrev,
  hasNext,
  onToggleReveal,
  onTogglePractice,
  onPrev,
  onNext,
  onUpdateProgress,
  onGraded,
}) {
  const secMeta = SECTION_STYLE[q.section] || SECTION_STYLE.common;
  const SecIcon = secMeta.icon;
  const secLabel = STACK_SECTIONS.find((s) => s.id === q.section)?.shortLabel || q.section;

  return (
    <Card
      className={`space-y-3 transition-colors ${
        st.status === 'solved'
          ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-500/35 dark:bg-emerald-500/5'
          : st.status === 'revisit'
          ? 'border-amber-300 bg-amber-50/40 dark:border-amber-500/35 dark:bg-amber-500/5'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${secMeta.badge}`}
            >
              <SecIcon className="w-3 h-3" />
              {secLabel}
            </span>
            <Badge
              variant={
                q.difficulty === 'Easy'
                  ? 'success'
                  : q.difficulty === 'Hard'
                  ? 'danger'
                  : 'warning'
              }
            >
              {q.difficulty}
            </Badge>
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{q.title}</h3>
          <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
            {q.prompt}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <Button
            size="sm"
            variant={practicing ? 'primary' : 'secondary'}
            icon={PenLine}
            onClick={() => onTogglePractice(q.id)}
          >
            {practicing ? 'Close' : 'Answer'}
          </Button>
          <Button
            size="sm"
            variant={revealed ? 'primary' : 'outline'}
            icon={revealed ? EyeOff : Eye}
            onClick={() => onToggleReveal(q.id)}
          >
            {revealed ? 'Hide' : 'Solution'}
          </Button>
          <button
            type="button"
            title="Bookmark"
            onClick={() =>
              onUpdateProgress({ id: q.id, section: `sw_${q.stack}` }, { bookmarked: !st.bookmarked })
            }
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
            title="Mark Revisit"
            onClick={() =>
              onUpdateProgress(
                { id: q.id, section: `sw_${q.stack}` },
                { status: st.status === 'revisit' ? 'unseen' : 'revisit' }
              )
            }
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
            title="Mark Solved"
            onClick={() =>
              onUpdateProgress(
                { id: q.id, section: `sw_${q.stack}` },
                { status: st.status === 'solved' ? 'unseen' : 'solved' }
              )
            }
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

      {q.code && (
        <SolutionCodeBlock
          code={q.code}
          section={q.stack}
          variant={
            q.section === 'find_bug'
              ? 'bug'
              : q.section === 'fix_code'
              ? 'broken'
              : q.section === 'predict_output'
              ? 'snippet'
              : 'default'
          }
          labelOverride={
            q.section === 'find_bug'
              ? 'Buggy Code — Find the Issue'
              : q.section === 'fix_code'
              ? 'Broken Code — Fix It'
              : q.section === 'predict_output'
              ? 'Code Snippet — Predict Output'
              : ''
          }
        />
      )}

      {/* Inline Write / Voice Answer + Instant Evaluation + Prev / Next */}
      {practicing && (
        <PracticeCardWorkspace
          key={`practice_${q.id}`}
          question={q}
          sectionLabel={secLabel}
          hasPrev={hasPrev}
          hasNext={hasNext}
          onPrev={onPrev}
          onNext={onNext}
          onGraded={onGraded}
        />
      )}

      {/* Direct Solution Peek */}
      {revealed && !practicing && (
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
          {(() => {
            const raw = q.answer || '';
            const techSplit = raw.split(/\n?\s*Technical detail:\s*/i);
            const hasSplit = techSplit.length > 1;
            const simpleText = techSplit[0].replace(/^In simple terms:\s*/i, '').trim();
            const technicalText = hasSplit ? techSplit.slice(1).join(' ').trim() : '';

            return hasSplit ? (
              <div className="space-y-2">
                <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 dark:bg-sky-500/10 dark:border-sky-500/30 dark:text-sky-100 leading-relaxed">
                  <strong className="text-sky-800 dark:text-sky-300">
                    In Simple Terms (Beginner-Friendly):{' '}
                  </strong>
                  {simpleText}
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-100 leading-relaxed">
                  <strong className="text-emerald-800 dark:text-emerald-300">
                    Technical Explanation (Mid / Senior):{' '}
                  </strong>
                  {technicalText}
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-100 leading-relaxed">
                <strong className="text-emerald-800 dark:text-emerald-300">
                  {q.section === 'predict_output'
                    ? 'Exact Output: '
                    : q.section === 'find_bug'
                    ? 'Bug & Fix Explanation: '
                    : q.section === 'fix_code'
                    ? 'Fix Explanation: '
                    : 'Answer: '}
                </strong>
                {raw}
              </div>
            );
          })()}

          {q.fixCode && (
            <SolutionCodeBlock
              code={q.fixCode}
              section={q.stack}
              variant="fix"
              labelOverride="Corrected Code"
            />
          )}

          {q.explanation && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300 leading-relaxed">
              <strong className="text-indigo-700 dark:text-indigo-300">
                Logic &amp; Why It Matters:{' '}
              </strong>
              {q.explanation}
            </div>
          )}
        </div>
      )}

      <DeepDiveActions
        question={q}
        stackLabel={STACK_REGISTRY.find((s) => s.id === q.stack)?.label || q.stack}
      />
    </Card>
  );
});

/**
 * TechStackDashboard
 *
 * 2-stage flow with full in-page practice (write + voice + instant % check + Next):
 * 1) Choose a Tech Stack from the dropdown (or quick cards).
 * 2) Opens a dedicated dashboard strictly scoped to THAT stack's 510–519 questions
 *    across 7 sections with real pagination, lazy loading, debounced search, and Focus Mode.
 */
export const TechStackDashboard = ({ progressMap = {}, onUpdateProgress }) => {
  const [selectedStackId, setSelectedStackId] = useState('');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [activeSection, setActiveSection] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [focusMode, setFocusMode] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);

  const [revealedIds, setRevealedIds] = useState({});
  const [practicingId, setPracticingId] = useState('');
  const listTopRef = useRef(null);

  const activeStack = STACK_REGISTRY.find((s) => s.id === selectedStackId) || null;

  // Debounce search input so typing stays silky smooth over 519 questions
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
      setFocusIndex(0);
    }, 150);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    if (!selectedStackId) {
      setQuestions([]);
      setLoadError('');
      return;
    }
    let cancelled = false;
    setLoading(true);
    setLoadError('');
    setActiveSection('all');
    setDifficultyFilter('All');
    setStatusFilter('All');
    setSearchInput('');
    setSearch('');
    setPage(1);
    setFocusIndex(0);
    setRevealedIds({});
    setPracticingId('');

    loadStackBank(selectedStackId)
      .then((list) => {
        if (!cancelled) {
          setQuestions(list);
          // Open the very first question ready to practice immediately!
          if (list[0]) setPracticingId(list[0].id);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setQuestions([]);
          setLoadError(err?.message || 'Could not load this tech stack bank.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedStackId]);

  const sectionCounts = useMemo(() => {
    const counts = { all: questions.length };
    for (const s of STACK_SECTIONS) {
      if (s.id !== 'all') counts[s.id] = 0;
    }
    for (const q of questions) {
      if (counts[q.section] !== undefined) counts[q.section]++;
    }
    return counts;
  }, [questions]);

  const stats = useMemo(() => {
    let solved = 0;
    let revisit = 0;
    let easy = 0;
    let medium = 0;
    let hard = 0;
    for (const q of questions) {
      const st = progressMap[q.id]?.status;
      if (st === 'solved') solved++;
      if (st === 'revisit') revisit++;
      if (q.difficulty === 'Easy') easy++;
      else if (q.difficulty === 'Hard') hard++;
      else medium++;
    }
    return { solved, revisit, easy, medium, hard, total: questions.length };
  }, [questions, progressMap]);

  const filteredQuestions = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (activeSection !== 'all' && q.section !== activeSection) return false;
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) return false;
      const st = progressMap[q.id];
      if (statusFilter === 'Solved' && st?.status !== 'solved') return false;
      if (statusFilter === 'Revisit' && st?.status !== 'revisit') return false;
      if (statusFilter === 'Bookmarked' && !st?.bookmarked) return false;
      if (statusFilter === 'Unsolved' && st?.status === 'solved') return false;
      if (needle) {
        return (
          q.title.toLowerCase().includes(needle) ||
          q.prompt.toLowerCase().includes(needle) ||
          q.answer.toLowerCase().includes(needle) ||
          (q.code || '').toLowerCase().includes(needle)
        );
      }
      return true;
    });
  }, [questions, activeSection, difficultyFilter, statusFilter, search, progressMap]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const safeFocusIdx = Math.min(focusIndex, Math.max(0, filteredQuestions.length - 1));

  const visibleQuestions = useMemo(() => {
    if (focusMode) {
      return filteredQuestions[safeFocusIdx] ? [filteredQuestions[safeFocusIdx]] : [];
    }
    const start = (safePage - 1) * pageSize;
    return filteredQuestions.slice(start, start + pageSize);
  }, [filteredQuestions, focusMode, safeFocusIdx, safePage, pageSize]);

  const scrollToListTop = useCallback(() => {
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handlePageChange = useCallback(
    (nextPage) => {
      setPage(nextPage);
      const firstOfNext = filteredQuestions[(nextPage - 1) * pageSize];
      if (firstOfNext) setPracticingId(firstOfNext.id);
      scrollToListTop();
    },
    [filteredQuestions, pageSize, scrollToListTop]
  );

  const handleToggleReveal = useCallback((id) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleTogglePractice = useCallback((id) => {
    setPracticingId((prev) => (prev === id ? '' : id));
  }, []);

  const handleJumpRelative = useCallback(
    (globalIdx, delta) => {
      const targetIdx = globalIdx + delta;
      if (targetIdx < 0 || targetIdx >= filteredQuestions.length) return;
      const targetQ = filteredQuestions[targetIdx];
      if (focusMode) {
        setFocusIndex(targetIdx);
      } else {
        setPage(Math.floor(targetIdx / pageSize) + 1);
      }
      setPracticingId(targetQ.id);
      scrollToListTop();
    },
    [filteredQuestions, focusMode, pageSize, scrollToListTop]
  );

  const handleAutoMarkSolved = useCallback(
    (q, evaluation) => {
      if (evaluation.score >= 85 && progressMap[q.id]?.status !== 'solved') {
        onUpdateProgress({ id: q.id, section: `sw_${q.stack}` }, { status: 'solved' });
      }
    },
    [onUpdateProgress, progressMap]
  );

  // ── STAGE 1: Tech Stack Dropdown Selector Screen ───────────────────────────
  if (!selectedStackId) {
    return (
      <div className="space-y-6">
        <Card className="border-indigo-300 dark:border-indigo-500/40 bg-gradient-to-br from-indigo-50/70 to-white dark:from-slate-900 dark:to-indigo-950/25">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <Badge variant="purple">12 Dedicated Dashboards · 6,177 Qs</Badge>
              <Badge variant="success">Write &amp; Voice Practice</Badge>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Choose Your Tech Stack to Open Its Dedicated Interview Dashboard
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Practice everything <strong>right inside one screen</strong> — write or speak your answer, submit for instant <strong>% match + improvement feedback</strong>, view clean reference code, and click <strong>Next</strong>. Zero switching tabs or external sites.
            </p>

            <div className="pt-2">
              <label
                htmlFor="tech-stack-dropdown"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Select Tech Stack
              </label>
              <select
                id="tech-stack-dropdown"
                value={selectedStackId}
                onChange={(e) => setSelectedStackId(e.target.value)}
                className="w-full sm:max-w-md bg-white dark:bg-slate-950 border-2 border-indigo-400 dark:border-indigo-500 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
              >
                <option value="">-- Choose a Tech Stack (e.g., Java, Python, Full-Stack, AI/ML) --</option>
                {STACK_REGISTRY.map((stack) => (
                  <option key={stack.id} value={stack.id}>
                    {stack.label} ({stack.targetCount}+ Questions)
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* Quick-Launch Stack Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {STACK_REGISTRY.map((stack) => (
            <button
              key={stack.id}
              type="button"
              onClick={() => setSelectedStackId(stack.id)}
              className="text-left p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-500 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {stack.label}
                </span>
                <Badge variant="primary" className="shrink-0 whitespace-nowrap">
                  {stack.targetCount}+ Qs
                </Badge>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed mb-2.5">
                {stack.tagline}
              </p>
              <div className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                Write / Voice / Instant % Check / Next →
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ── STAGE 2: Dedicated Isolated Dashboard for the Chosen Tech Stack ─────────
  return (
    <div className="space-y-5">
      {/* Stack Header + Change Stack / Quick Switch Dropdown */}
      <Card className="border-indigo-300 dark:border-indigo-500/40 bg-gradient-to-br from-indigo-50/70 to-white dark:from-slate-900 dark:to-indigo-950/20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                icon={ChevronLeft}
                onClick={() => setSelectedStackId('')}
              >
                All Stacks
              </Button>
              <Badge variant="purple">Isolated Stack Mode</Badge>
              {!loading && <Badge variant="success">{stats.total} Questions</Badge>}
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {activeStack?.label} — Interactive Practice Dashboard
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {activeStack?.tagline}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0">
            <select
              aria-label="Switch tech stack"
              value={selectedStackId}
              onChange={(e) => setSelectedStackId(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              {STACK_REGISTRY.map((s) => (
                <option key={s.id} value={s.id}>
                  Switch: {s.label}
                </option>
              ))}
            </select>
            <Button
              size="sm"
              variant={focusMode ? 'primary' : 'outline'}
              icon={focusMode ? List : Maximize2}
              onClick={() => {
                setFocusMode((v) => !v);
                if (!focusMode && filteredQuestions[safeFocusIdx]) {
                  setPracticingId(filteredQuestions[safeFocusIdx].id);
                }
              }}
            >
              {focusMode ? 'List View' : '1-by-1 Focus'}
            </Button>
            <Link to="/interviews">
              <Button size="sm" variant="outline" icon={MessageSquare}>
                Mock Interview
              </Button>
            </Link>
            <Link to="/tips">
              <Button size="sm" variant="outline" icon={Lightbulb}>
                Tips
              </Button>
            </Link>
          </div>
        </div>

        {!loading && stats.total > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge variant="success">Easy: {stats.easy}</Badge>
              <Badge variant="warning">Medium: {stats.medium}</Badge>
              <Badge variant="danger">Hard: {stats.hard}</Badge>
              <Badge variant="neutral">Revisit: {stats.revisit}</Badge>
            </div>
            <div className="w-full sm:w-56">
              <div className="flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                <span>Stack Progress</span>
                <span>
                  {stats.solved}/{stats.total} solved
                </span>
              </div>
              <ProgressBar
                progress={stats.total ? Math.round((stats.solved / stats.total) * 100) : 0}
                color="emerald"
              />
            </div>
          </div>
        )}
      </Card>

      {loading ? (
        <LoadingSpinner label={`Lazy-loading 500+ ${activeStack?.label || ''} questions...`} size="md" />
      ) : loadError ? (
        <Card className="border-rose-300 dark:border-rose-500/40">
          <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{loadError}</span>
          </div>
        </Card>
      ) : (
        <>
          {/* 7 Section Dashboard Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {STACK_SECTIONS.map((sec) => {
              const active = activeSection === sec.id;
              const style = SECTION_STYLE[sec.id];
              const Icon = style?.icon || Layers;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(sec.id);
                    setPage(1);
                    setFocusIndex(0);
                    const firstMatch =
                      sec.id === 'all'
                        ? questions[0]
                        : questions.find((q) => q.section === sec.id);
                    if (firstMatch) setPracticingId(firstMatch.id);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-indigo-400 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-200 dark:hover:border-indigo-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className={`text-xs font-bold ${active ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'}`}>
                      {sectionCounts[sec.id] || 0}
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold leading-tight">{sec.shortLabel}</div>
                </button>
              );
            })}
          </div>

          {/* Search & Filters */}
          <div ref={listTopRef} className="grid grid-cols-1 md:grid-cols-12 gap-2.5 scroll-mt-4">
            <div className="relative md:col-span-6">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={`Search ${activeStack?.label} questions, code, or concepts...`}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <select
              value={difficultyFilter}
              onChange={(e) => {
                setDifficultyFilter(e.target.value);
                setPage(1);
                setFocusIndex(0);
              }}
              className="md:col-span-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
                setFocusIndex(0);
              }}
              className="md:col-span-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Status</option>
              <option value="Unsolved">Unsolved</option>
              <option value="Solved">Solved</option>
              <option value="Revisit">Revisit</option>
              <option value="Bookmarked">Bookmarked</option>
            </select>
          </div>

          {/* Focus Mode Counter OR Top Pagination Bar */}
          {focusMode && filteredQuestions.length > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-indigo-300 bg-indigo-50/50 dark:border-indigo-500/40 dark:bg-indigo-500/10 text-xs">
              <span className="font-bold text-indigo-900 dark:text-indigo-200">
                Focus Mode — Question {safeFocusIdx + 1} of {filteredQuestions.length}
              </span>
              <span className="text-[11px] text-slate-600 dark:text-slate-400">
                Type or speak your answer, submit for instant % feedback, then click Next.
              </span>
            </div>
          ) : (
            <PaginationBar
              page={safePage}
              totalPages={totalPages}
              totalItems={filteredQuestions.length}
              pageSize={pageSize}
              onPageChange={handlePageChange}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
          )}

          {/* Question Cards */}
          <div className="space-y-3">
            {visibleQuestions.length === 0 ? (
              <Card>
                <p className="text-xs text-slate-600 dark:text-slate-400 text-center py-6">
                  No questions match your current filters. Try clearing search or changing section.
                </p>
              </Card>
            ) : (
              visibleQuestions.map((q, localIdx) => {
                const globalIdx = focusMode ? safeFocusIdx : (safePage - 1) * pageSize + localIdx;
                return (
                  <StackQuestionCard
                    key={q.id}
                    q={q}
                    st={progressMap[q.id] || {}}
                    revealed={!!revealedIds[q.id]}
                    practicing={focusMode || practicingId === q.id}
                    hasPrev={globalIdx > 0}
                    hasNext={globalIdx < filteredQuestions.length - 1}
                    onToggleReveal={handleToggleReveal}
                    onTogglePractice={handleTogglePractice}
                    onPrev={() => handleJumpRelative(globalIdx, -1)}
                    onNext={() => handleJumpRelative(globalIdx, 1)}
                    onUpdateProgress={onUpdateProgress}
                    onGraded={handleAutoMarkSolved}
                  />
                );
              })
            )}
          </div>

          {/* Bottom Pagination Bar */}
          {!focusMode && (
            <PaginationBar
              page={safePage}
              totalPages={totalPages}
              totalItems={filteredQuestions.length}
              pageSize={pageSize}
              onPageChange={handlePageChange}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
          )}
        </>
      )}
    </div>
  );
};
