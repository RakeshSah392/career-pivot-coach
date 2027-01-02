import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Code2,
  BookOpen,
  Search,
  Bookmark,
  CheckCircle2,
  RotateCcw,
  Eye,
  Gamepad2,
  Flame,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  PlayCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { practiceApi } from '../api/client.js';
import { enqueueMutation } from '../offline/syncQueue.js';
import { Card, Button, Badge, ProgressBar, Alert, LoadingSpinner } from '../components/UI.jsx';
import { GameModal } from '../components/games/GameModal.jsx';
import { SolutionCodeBlock } from '../components/questions/SolutionCodeBlock.jsx';
import { TieredDsaLab } from '../components/questions/TieredDsaLab.jsx';
import { TechStackDashboard } from '../components/questions/TechStackDashboard.jsx';
import { DeepDiveActions } from '../components/questions/DeepDiveActions.jsx';

const STORAGE_KEY = 'cpc_practice_progress_v1';

const readLocalProgress = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
};

const writeLocalProgress = (map) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
};

export const QuestionBankPage = () => {
  const { email } = useAuth();

  const [workspaceMode, setWorkspaceMode] = useState('tiered_dsa'); // 'tiered_dsa' | 'challenges' | 'core_250'
  const [coreBank, setCoreBank] = useState(null); // Lazy-loaded only when Core 250 tab is opened
  const [coreBankLoading, setCoreBankLoading] = useState(false);

  useEffect(() => {
    if (workspaceMode !== 'core_250' || coreBank) return;
    let cancelled = false;
    setCoreBankLoading(true);
    import('../data/questionBank/index.js')
      .then((mod) => {
        if (!cancelled) {
          setCoreBank({
            QUESTION_BANK: mod.QUESTION_BANK || [],
            QUESTIONS_BY_SECTION: mod.QUESTIONS_BY_SECTION || {},
            SECTIONS: mod.SECTIONS || [],
            CHEAT_SHEETS: mod.CHEAT_SHEETS || {},
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setCoreBankLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [workspaceMode, coreBank]);

  const QUESTION_BANK = useMemo(() => coreBank?.QUESTION_BANK || [], [coreBank]);
  const QUESTIONS_BY_SECTION = useMemo(() => coreBank?.QUESTIONS_BY_SECTION || {}, [coreBank]);
  const SECTIONS = useMemo(() => coreBank?.SECTIONS || [], [coreBank]);
  const CHEAT_SHEETS = useMemo(() => coreBank?.CHEAT_SHEETS || {}, [coreBank]);
  const [activeSection, setActiveSection] = useState('dsa_arrays'); // section id | 'review_queue' | 'bookmarked'
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showCheatSheet, setShowCheatSheet] = useState(true);

  const [progressMap, setProgressMap] = useState(() => readLocalProgress());
  const [streakDays, setStreakDays] = useState(0);
  const [revealed, setRevealed] = useState({}); // { [qId]: { hint, approach, complexity, solution } }
  const [expandedId, setExpandedId] = useState('');

  // Optional Code Review drawer state
  const [codeDraft, setCodeDraft] = useState('');
  const [codeLang, setCodeLang] = useState('javascript');
  const [reviewConsent, setReviewConsent] = useState(false);
  const [reviewResult, setReviewResult] = useState(null);
  const [reviewing, setReviewing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Brain-Break Game modal
  const [gameModal, setGameModal] = useState({ open: false, gameId: 'pattern_match' });

  const loadProgress = useCallback(async () => {
    if (!email) return;
    try {
      const res = await practiceApi.getProgress(email);
      if (res?.data?.items) {
        const nextMap = { ...readLocalProgress() };
        for (const item of res.data.items) {
          nextMap[item.questionId] = item;
        }
        setProgressMap(nextMap);
        writeLocalProgress(nextMap);
        setStreakDays(res.data.currentStreakDays || 0);
      }
    } catch {
      // Offline / local fallback already loaded
    }
  }, [email]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const updateQuestionState = async (question, patch) => {
    const prev = progressMap[question.id] || {
      questionId: question.id,
      sectionId: question.section,
      status: 'unseen',
      bookmarked: false,
    };
    const nextItem = { ...prev, ...patch, sectionId: question.section };
    const nextMap = { ...progressMap, [question.id]: nextItem };
    setProgressMap(nextMap);
    writeLocalProgress(nextMap);

    if (email) {
      try {
        const res = await practiceApi.updateProgress(email, question.id, {
          sectionId: question.section,
          ...patch,
        });
        if (res?.data?.currentStreakDays !== undefined) {
          setStreakDays(res.data.currentStreakDays);
        }
      } catch {
        await enqueueMutation({
          type: 'dsa_progress',
          email,
          payload: { questionId: question.id, patch: { sectionId: question.section, ...patch } },
        });
      }
    }
  };

  const toggleReveal = (qId, step) => {
    setRevealed((prev) => ({
      ...prev,
      [qId]: { ...(prev[qId] || {}), [step]: !prev[qId]?.[step] },
    }));
  };

  const handleCodeReview = async (questionTitle) => {
    if (!codeDraft.trim()) return;
    setReviewing(true);
    setErrorMsg('');
    setReviewResult(null);
    try {
      const res = await practiceApi.reviewCode(email, {
        questionTitle,
        language: codeLang,
        code: codeDraft.trim(),
        consentToAiProcessing: reviewConsent,
      });
      if (res?.data) setReviewResult(res.data);
    } catch (err) {
      setErrorMsg(err.message || 'Code review failed.');
    } finally {
      setReviewing(false);
    }
  };

  const handleGameComplete = async (gameId, result) => {
    if (!email) return;
    try {
      await practiceApi.saveGameScore(email, gameId, result);
    } catch {
      // ignore offline
    }
  };

  const stats = useMemo(() => {
    let solved = 0;
    let revisit = 0;
    let bookmarked = 0;
    for (const q of QUESTION_BANK) {
      const st = progressMap[q.id];
      if (st?.status === 'solved') solved++;
      if (st?.status === 'revisit') revisit++;
      if (st?.bookmarked) bookmarked++;
    }
    const allSolved = Object.values(progressMap).filter((st) => st?.status === 'solved').length;
    const allRevisit = Object.values(progressMap).filter((st) => st?.status === 'revisit').length;
    return { solved, revisit, bookmarked, total: QUESTION_BANK.length, allSolved, allRevisit };
  }, [progressMap, QUESTION_BANK]);

  const displayedQuestions = useMemo(() => {
    let base =
      activeSection === 'review_queue'
        ? QUESTION_BANK.filter((q) => progressMap[q.id]?.status === 'revisit')
        : activeSection === 'bookmarked'
        ? QUESTION_BANK.filter((q) => progressMap[q.id]?.bookmarked)
        : QUESTIONS_BY_SECTION[activeSection] || [];

    if (difficultyFilter !== 'All') {
      base = base.filter((q) => q.difficulty === difficultyFilter);
    }
    const needle = search.trim().toLowerCase();
    if (needle) {
      base = base.filter(
        (q) =>
          q.title.toLowerCase().includes(needle) ||
          q.pattern.toLowerCase().includes(needle) ||
          q.prompt.toLowerCase().includes(needle)
      );
    }
    return base;
  }, [activeSection, difficultyFilter, search, progressMap, QUESTION_BANK, QUESTIONS_BY_SECTION]);

  const activeCheatSheet = CHEAT_SHEETS[activeSection] || null;

  const sectionSolved = useMemo(() => {
    if (!activeCheatSheet) return 0;
    return (QUESTIONS_BY_SECTION[activeSection] || []).filter(
      (q) => progressMap[q.id]?.status === 'solved'
    ).length;
  }, [activeSection, activeCheatSheet, progressMap, QUESTIONS_BY_SECTION]);

  const sectionTotal = activeCheatSheet
    ? (QUESTIONS_BY_SECTION[activeSection] || []).length
    : 0;

  return (
    <div className="max-w-6xl mx-auto py-6 space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/75 dark:border-white/[0.08]">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Code2 className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span className="liquid-gradient-text">DSA Lab</span> &amp; Tech Stack Dashboards
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Prerequisites &amp; 1,150 tiered DSA problems, plus 12 isolated Tech Stack dashboards (500+ questions each) and the Core 250 Q&amp;A bank.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success">Solved: {stats.allSolved} (Core {stats.solved}/{stats.total})</Badge>
          <Badge variant="warning">Revisit: {stats.allRevisit}</Badge>
          <Badge variant="purple">
            <Flame className="w-3 h-3 inline mr-1" /> Streak: {streakDays}d
          </Badge>
          <Button
            size="sm"
            variant="outline"
            icon={Gamepad2}
            onClick={() => setGameModal({ open: true, gameId: 'pattern_match' })}
          >
            Brain Break
          </Button>
        </div>
      </div>

      {/* Top-Level Mode Switcher */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'tiered_dsa', label: 'Tiered DSA Lab (250 / 400 / 500)' },
          { id: 'challenges', label: 'Tech Stack Dashboards (12 × 500+ Qs)' },
          { id: 'core_250', label: `Core ${stats.total} Q&A Bank` },
        ].map((tab) => {
          const active = workspaceMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setWorkspaceMode(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-indigo-500 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:border-indigo-500'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {errorMsg && <Alert type="danger" message={errorMsg} />}

      {workspaceMode === 'tiered_dsa' && (
        <TieredDsaLab progressMap={progressMap} onUpdateProgress={updateQuestionState} />
      )}

      {workspaceMode === 'challenges' && (
        <TechStackDashboard progressMap={progressMap} onUpdateProgress={updateQuestionState} />
      )}

      {workspaceMode === 'core_250' && (
        coreBankLoading ? (
          <div className="py-12">
            <LoadingSpinner label="Loading Core 250 Q&A Bank..." size="md" />
          </div>
        ) : (
        <div className="space-y-6">
      {/* Section Pills */}
      <div className="flex flex-wrap gap-1.5">
        {SECTIONS.map((s) => {
          const active = activeSection === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setActiveSection(s.id);
                setExpandedId('');
                setReviewResult(null);
              }}
              className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-300 hover:border-indigo-500 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:border-indigo-500'
              }`}
            >
              {s.title.split(':')[0]} ({s.count})
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setActiveSection('review_queue')}
          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
            activeSection === 'review_queue'
              ? 'bg-amber-500 text-slate-950'
              : 'bg-amber-50 text-amber-800 border border-amber-300 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30'
          }`}
        >
          Weak-Spot Queue ({stats.revisit})
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('bookmarked')}
          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
            activeSection === 'bookmarked'
              ? 'bg-purple-600 text-white'
              : 'bg-purple-50 text-purple-800 border border-purple-300 dark:bg-purple-500/10 dark:text-purple-300 dark:border-purple-500/30'
          }`}
        >
          Bookmarked ({stats.bookmarked})
        </button>
      </div>

      {/* Starter Cheat Sheet Card */}
      {activeCheatSheet && (
        <Card className="border-indigo-300 dark:border-indigo-500/30 bg-gradient-to-br from-indigo-50/70 to-white dark:from-slate-900 dark:to-indigo-950/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Starter Cheat Sheet
                </span>
                <Badge variant="neutral">{activeCheatSheet.complexity}</Badge>
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{activeCheatSheet.title}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{activeCheatSheet.whenToRecognize}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-28">
                <div className="text-[10px] text-slate-600 dark:text-slate-400 mb-1 text-right">
                  {sectionSolved}/{sectionTotal} solved
                </div>
                <ProgressBar progress={sectionTotal ? Math.round((sectionSolved / sectionTotal) * 100) : 0} color="emerald" />
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowCheatSheet((v) => !v)}
                icon={showCheatSheet ? ChevronUp : ChevronDown}
              >
                {showCheatSheet ? 'Hide' : 'Show'}
              </Button>
            </div>
          </div>

          {showCheatSheet && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">Key Solving Patterns</div>
                {activeCheatSheet.patterns.map((p, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                    <div className="font-semibold text-slate-900 dark:text-white">{p.name}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{p.tip}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase text-amber-700 dark:text-amber-300">Common Traps</div>
                <ul className="space-y-1.5 bg-white dark:bg-slate-950/70 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  {activeCheatSheet.commonTraps.map((trap, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                      <span className="text-amber-600 dark:text-amber-400 font-bold">!</span>
                      <span>{trap}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Gamepad2}
                  onClick={() =>
                    setGameModal({
                      open: true,
                      gameId: activeSection.startsWith('dsa_') ? 'complexity_sprint' : 'bug_hunt',
                    })
                  }
                >
                  Take a 45s Brain Break
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Search & Difficulty Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, pattern, or concept..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div className="flex gap-1.5">
          {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setDifficultyFilter(diff)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                difficultyFilter === diff
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-300 text-slate-700 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {displayedQuestions.length === 0 ? (
          <Card>
            <p className="text-xs text-slate-600 dark:text-slate-400 text-center py-6">
              {activeSection === 'review_queue'
                ? 'Your Spaced-Repetition Weak-Spot Queue is empty! Mark any tricky question "Revisit" to resurface it here.'
                : activeSection === 'bookmarked'
                ? 'No bookmarked questions yet.'
                : 'No questions match your current filter.'}
            </p>
          </Card>
        ) : (
          displayedQuestions.map((q) => {
            const p = progressMap[q.id] || {};
            const isExpanded = expandedId === q.id;
            const rev = revealed[q.id] || {};
            const isLeetCode = q.practiceType === 'leetcode';

            return (
              <Card
                key={q.id}
                className={`transition-all ${
                  p.status === 'solved'
                    ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-500/35 dark:bg-emerald-500/5'
                    : p.status === 'revisit'
                    ? 'border-amber-300 bg-amber-50/50 dark:border-amber-500/35 dark:bg-amber-500/5'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setExpandedId(isExpanded ? '' : q.id);
                      setReviewResult(null);
                    }}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-1">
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
                      <Badge variant="neutral">{q.pattern}</Badge>
                      {p.status === 'revisit' && (
                        <Badge variant="warning">Review Day {p.intervalDays || 1}</Badge>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{q.title}</h3>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Quick-launch Practice (LeetCode / Docs) */}
                    <a
                      href={q.practiceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={q.practiceLabel}
                      aria-label={`${q.practiceLabel}: ${q.title}`}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        isLeetCode
                          ? 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/10 dark:border-amber-500/40 dark:text-amber-300 dark:hover:bg-amber-500/20'
                          : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:border-indigo-500/40 dark:text-indigo-300 dark:hover:bg-indigo-500/20'
                      }`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    {/* Quick-launch YouTube Explanation */}
                    <a
                      href={q.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Watch Explanation (YouTube)"
                      aria-label={`Watch YouTube explanation for ${q.title}`}
                      className="p-1.5 rounded-lg border bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:border-rose-500/40 dark:text-rose-300 dark:hover:bg-rose-500/20 transition-colors"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => updateQuestionState(q, { bookmarked: !p.bookmarked })}
                      className={`p-1.5 rounded-lg border cursor-pointer ${
                        p.bookmarked
                          ? 'bg-purple-100 border-purple-400 text-purple-700 dark:bg-purple-500/20 dark:border-purple-500 dark:text-purple-300'
                          : 'bg-white border-slate-300 text-slate-500 hover:text-slate-900 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:text-white'
                      }`}
                      title="Bookmark"
                      aria-label={`Bookmark ${q.title}`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                    <Button
                      size="sm"
                      variant={p.status === 'revisit' ? 'primary' : 'outline'}
                      icon={RotateCcw}
                      onClick={() =>
                        updateQuestionState(q, {
                          status: p.status === 'revisit' ? 'unseen' : 'revisit',
                        })
                      }
                    >
                      Revisit
                    </Button>
                    <Button
                      size="sm"
                      variant={p.status === 'solved' ? 'success' : 'secondary'}
                      icon={CheckCircle2}
                      onClick={() =>
                        updateQuestionState(q, {
                          status: p.status === 'solved' ? 'unseen' : 'solved',
                        })
                      }
                    >
                      {p.status === 'solved' ? 'Solved' : 'Mark Solved'}
                    </Button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{q.prompt}</p>

                    {/* Direct Practice & YouTube Action Buttons */}
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={q.practiceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          isLeetCode
                            ? 'bg-amber-500 text-slate-950 border-amber-500 hover:bg-amber-400'
                            : 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-500'
                        }`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {isLeetCode ? 'Solve on LeetCode' : 'Open Practice'}
                      </a>
                      <a
                        href={q.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200 dark:hover:bg-rose-500/25 transition-colors"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        Watch Explanation (YouTube)
                      </a>
                    </div>

                    {/* Progressive Reveal Buttons */}
                    <div className="flex flex-wrap gap-2">
                      {[
                        { key: 'hint', label: '1. Hint' },
                        { key: 'approach', label: '2. Approach' },
                        { key: 'complexity', label: '3. Complexity' },
                        { key: 'solution', label: '4. Solution' },
                      ].map((step) => (
                        <Button
                          key={step.key}
                          size="sm"
                          variant={rev[step.key] ? 'primary' : 'outline'}
                          icon={Eye}
                          onClick={() => toggleReveal(q.id, step.key)}
                        >
                          {step.label}
                        </Button>
                      ))}
                    </div>

                    {rev.hint && (
                      <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 dark:bg-slate-950 dark:border-slate-800 dark:text-amber-200">
                        <strong className="text-amber-700 dark:text-amber-400">Hint:</strong> {q.hint}
                      </div>
                    )}
                    {rev.approach && (
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-200">
                        <strong className="text-indigo-700 dark:text-indigo-400">Approach:</strong> {q.approach}
                      </div>
                    )}
                    {rev.complexity && (
                      <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-slate-950 dark:border-slate-800 dark:text-emerald-300 font-mono">
                        <strong>Complexity:</strong> {q.complexity}
                      </div>
                    )}
                    {rev.solution && (
                      <SolutionCodeBlock code={q.solution} section={q.section} />
                    )}

                    <DeepDiveActions question={q} stackLabel={q.pattern || q.section} />

                    {/* Optional AI Code Review & Dry-Run (for DSA sections) */}
                    {q.section.startsWith('dsa_') && (
                      <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" /> Optional Code Review & Dry-Run
                          </span>
                          <select
                            value={codeLang}
                            onChange={(e) => setCodeLang(e.target.value)}
                            className="bg-white border border-slate-300 text-slate-800 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-200 rounded px-2 py-1 text-[11px]"
                          >
                            <option value="javascript">JavaScript</option>
                            <option value="python">Python</option>
                            <option value="java">Java</option>
                            <option value="cpp">C++</option>
                          </select>
                        </div>
                        <textarea
                          rows={4}
                          value={codeDraft}
                          onChange={(e) => setCodeDraft(e.target.value)}
                          placeholder="Paste your solution code to check estimated Big-O, edge cases, and a dry-run trace..."
                          className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg p-2.5 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={reviewConsent}
                              onChange={(e) => setReviewConsent(e.target.checked)}
                              className="accent-indigo-500"
                            />
                            Allow optional AI review (static analyzer runs offline otherwise)
                          </label>
                          <Button
                            size="sm"
                            variant="secondary"
                            isLoading={reviewing}
                            disabled={!codeDraft.trim()}
                            onClick={() => handleCodeReview(q.title)}
                          >
                            Review Code
                          </Button>
                        </div>
                        {reviewResult && (
                          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-indigo-200 dark:border-indigo-500/30 space-y-1.5 text-[11px]">
                            <div className="flex flex-wrap gap-2">
                              <Badge variant={reviewResult.verdict === 'SOLID' ? 'success' : 'warning'}>
                                {reviewResult.verdict}
                              </Badge>
                              <Badge variant="neutral">Time: {reviewResult.estimatedTime}</Badge>
                              <Badge variant="neutral">Space: {reviewResult.estimatedSpace}</Badge>
                              <span className="text-slate-500">{reviewResult.engine}</span>
                            </div>
                            {reviewResult.issues?.map((i, idx) => (
                              <div key={idx} className="text-amber-700 dark:text-amber-300">• {i}</div>
                            ))}
                            <div className="text-slate-600 dark:text-slate-400 font-mono">{reviewResult.dryRunTrace}</div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>
        </div>
        )
      )}

      <GameModal
        isOpen={gameModal.open}
        gameId={gameModal.gameId}
        email={email}
        onClose={() => setGameModal((g) => ({ ...g, open: false }))}
        onComplete={handleGameComplete}
      />
    </div>
  );
};
