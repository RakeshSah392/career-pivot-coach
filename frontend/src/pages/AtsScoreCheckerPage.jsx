import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Gauge,
  UploadCloud,
  CheckCircle2,
  XCircle,
  Trash2,
  Copy,
  Check,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Sparkles,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { atsApi } from '../api/client.js';
import { Card, Button, Badge, ProgressBar, Alert, LoadingSpinner, AnimatedNumber } from '../components/UI.jsx';

const scoreColor = (score) => {
  if (score >= 85) return 'emerald';
  if (score >= 65) return 'indigo';
  if (score >= 45) return 'amber';
  return 'rose';
};

const shortLabel = (label = '') => {
  const l = label.toLowerCase();
  if (l.includes('keyword')) return 'Keywords';
  if (l.includes('semantic')) return 'Relevance';
  if (l.includes('impact')) return 'Impact';
  if (l.includes('format')) return 'Format';
  if (l.includes('section')) return 'Sections';
  if (l.includes('quality')) return 'Quality';
  return label;
};

/** Highlights the exact offending word/phrase inside the user's original resume line. */
const HighlightedOriginal = ({ text = '', highlight = '' }) => {
  if (!highlight || !text) return <span>{text}</span>;
  const idx = text.toLowerCase().indexOf(highlight.toLowerCase());
  if (idx === -1) return <span>{text}</span>;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + highlight.length);
  const after = text.slice(idx + highlight.length);
  return (
    <span>
      {before}
      <mark className="px-1 py-0.5 rounded bg-rose-200/80 text-rose-950 dark:bg-rose-500/30 dark:text-rose-100 font-semibold">
        {match}
      </mark>
      {after}
    </span>
  );
};

const CopyOptionButton = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer shrink-0 ${
        copied
          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40'
          : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-400 hover:text-indigo-700 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700 dark:hover:border-indigo-500'
      }`}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'Copied!' : 'Copy'}
    </button>
  );
};

const FILTER_OPTIONS = [
  { key: 'all', label: 'All Fixes' },
  { key: 'rewrite', label: 'Lines to Rewrite' },
  { key: 'keyword', label: 'Skills & Keywords' },
  { key: 'quick_fix', label: 'Quick Fixes' },
];

/**
 * Simple, professional ATS Score Checker (`/ats-checker`).
 * Shows your exact score, highlights the exact word/line hurting it with 2–3
 * copy-ready replacements, and tucks technical audit details neatly behind toggles.
 */
export const AtsScoreCheckerPage = () => {
  const { email } = useAuth();
  const fileInputRef = useRef(null);
  const uploadCardRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const [checking, setChecking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [checks, setChecks] = useState([]);
  const [activeCheck, setActiveCheck] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Clean UI view state
  const [fixFilter, setFixFilter] = useState('all');
  const [openDrawer, setOpenDrawer] = useState(null); // null | 'breakdown' | 'audit'
  const [showFormula, setShowFormula] = useState(false);

  const handleRecheck = () => {
    uploadCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => fileInputRef.current?.click(), 220);
  };

  const loadChecks = useCallback(async () => {
    if (!email) return;
    setLoading(true);
    try {
      const res = await atsApi.listScoreChecks(email);
      const list = res?.data || [];
      setChecks(list);
      if (list.length > 0) {
        setActiveCheck((prev) => prev || list[0]);
      }
    } catch (err) {
      console.warn('Failed to load ATS checks:', err.message);
    } finally {
      setLoading(false);
    }
  }, [email]);

  useEffect(() => {
    loadChecks();
  }, [loadChecks]);

  const pickFile = (file) => {
    if (!file) return;
    setErrorMsg('');
    const nameLower = file.name.toLowerCase();
    const ok =
      file.type === 'application/pdf' ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.type === 'text/plain' ||
      nameLower.endsWith('.pdf') ||
      nameLower.endsWith('.docx') ||
      nameLower.endsWith('.txt');
    if (!ok) {
      setErrorMsg('Please upload a text-based PDF, Word (.docx), or .txt resume.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('File exceeds the 5MB limit.');
      return;
    }
    setSelectedFile(file);
  };

  const handleCheck = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Please select a PDF or TXT resume to check.');
      return;
    }
    setChecking(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const fd = new FormData();
      fd.append('resume', selectedFile);
      fd.append('targetRole', targetRole.trim());
      fd.append('jobDescription', jobDescription.trim());

      const res = await atsApi.scoreCheck(email, fd);
      if (res?.data) {
        setActiveCheck(res.data);
        setChecks((prev) => [res.data, ...prev]);
        setFixFilter('all');
        setOpenDrawer(null);
        setSuccessMsg(
          `Scored "${res.data.filename}" → ${res.data.overallScore}/100. Scroll down for exact line-by-line fixes.`
        );
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    } catch (err) {
      setErrorMsg(err.message || 'Could not calculate ATS score.');
    } finally {
      setChecking(false);
    }
  };

  const handleDelete = async (checkId) => {
    try {
      await atsApi.deleteScoreCheck(email, checkId);
      setChecks((prev) => {
        const next = prev.filter((c) => c._id !== checkId);
        if (activeCheck?._id === checkId) {
          setActiveCheck(next[0] || null);
        }
        return next;
      });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to remove check.');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading ATS Score Checker..." size="lg" />;
  }

  // Derived data for the active check
  const pointsLost = activeCheck
    ? activeCheck.pointsLostTotal ?? Math.max(0, 100 - activeCheck.overallScore)
    : 0;
  const goalScore = activeCheck?.targetScoreGoal || 95;
  const pointsToGoal = activeCheck ? Math.max(0, goalScore - activeCheck.overallScore) : 0;
  const allFixes = Array.isArray(activeCheck?.lineFixes) ? activeCheck.lineFixes : [];
  const filteredFixes =
    fixFilter === 'all' ? allFixes : allFixes.filter((f) => f.kind === fixFilter);
  const deductions = Array.isArray(activeCheck?.deductions) ? activeCheck.deductions : [];
  const improvementPlan = Array.isArray(activeCheck?.improvementPlan)
    ? activeCheck.improvementPlan
    : [];
  const passedChecksCount = (activeCheck?.checks || []).filter((c) => c.passed).length;
  const totalChecksCount = (activeCheck?.checks || []).length;

  return (
    <div className="max-w-5xl mx-auto py-6 space-y-6">
      {/* Simple, Calm Header */}
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
          <Gauge className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          ATS Score Checker
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Upload your resume to see your exact score, the exact words or lines hurting it, and 2–3 ready-to-copy replacements.
        </p>
      </div>

      {errorMsg && <Alert type="danger" message={errorMsg} />}
      {successMsg && <Alert type="success" message={successMsg} />}

      {/* Step 1: Clean Upload Card */}
      <div ref={uploadCardRef}>
        <Card>
          <form onSubmit={handleCheck} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-5">
                <div
                  onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }}
                  onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    pickFile(e.dataTransfer?.files?.[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`h-full min-h-[144px] rounded-xl border-2 border-dashed p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                    dragActive
                      ? 'border-indigo-500 bg-indigo-500/10'
                      : selectedFile
                      ? 'border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/50 hover:border-indigo-400'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                    onChange={(e) => pickFile(e.target.files?.[0])}
                    className="hidden"
                  />
                  {selectedFile ? (
                    <>
                      <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400 mb-2" />
                      <span className="text-xs font-bold text-slate-900 dark:text-white break-all">
                        {selectedFile.name}
                      </span>
                      <span className="text-[11px] text-slate-500 mt-0.5">
                        {(selectedFile.size / 1024).toFixed(1)} KB · Ready
                      </span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-7 h-7 text-indigo-600 dark:text-indigo-400 mb-2" />
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">
                        Drop PDF, DOCX, or TXT resume
                      </span>
                      <span className="text-[11px] text-slate-500 mt-0.5">
                        Or click to browse (max 5MB)
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="md:col-span-7 space-y-2.5">
                <input
                  type="text"
                  placeholder="Target role (optional — e.g. MERN Stack Developer)"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
                <textarea
                  rows={4}
                  placeholder="Optional: Paste a Job Description for exact employer matching. Leave blank to automatically benchmark against standard hiring expectations for your role."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-slate-500">
                100% deterministic HR rubric — zero random AI scores. Same file always returns the exact same score.
              </span>
              <Button type="submit" size="md" isLoading={checking} disabled={!selectedFile} icon={Gauge}>
                Check My Resume
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {/* Active Result */}
      {activeCheck && (
        <div className="space-y-6 animate-fade-in-up">
          {/* Clean Score Overview Card */}
          <Card className="border-slate-200 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={activeCheck.mode === 'jd-matched' ? 'primary' : 'purple'}>
                    {activeCheck.mode === 'jd-matched'
                      ? 'JD Match'
                      : activeCheck.benchmarkRole
                      ? `Role Benchmark: ${activeCheck.benchmarkRole}`
                      : 'Resume Health'}
                  </Badge>
                  <Badge
                    variant={
                      scoreColor(activeCheck.overallScore) === 'emerald'
                        ? 'success'
                        : scoreColor(activeCheck.overallScore) === 'amber'
                        ? 'warning'
                        : scoreColor(activeCheck.overallScore) === 'rose'
                        ? 'danger'
                        : 'primary'
                    }
                  >
                    {activeCheck.hrVerdictLabel || activeCheck.grade}
                  </Badge>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white break-all">
                    {activeCheck.filename}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {activeCheck.overallScore >= goalScore
                      ? `Great job! You reached ${activeCheck.overallScore}/100 (above the ${goalScore}+ target).`
                      : `${pointsLost} point${pointsLost === 1 ? '' : 's'} below 100 — fix the highlighted lines below to reach ${goalScore}+ (+${pointsToGoal} pts needed).`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-center px-5 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    ATS Score
                  </div>
                  <div className="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400 leading-none mt-1">
                    <AnimatedNumber value={activeCheck.overallScore} />
                    <span className="text-base text-slate-400 font-semibold">/100</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Clean Single-Row Bars */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-5 border-t border-slate-200 dark:border-slate-800">
              {(activeCheck.scoreBreakdown || []).map((b) => {
                const lost =
                  typeof b.lostPoints === 'number'
                    ? b.lostPoints
                    : typeof b.maxPoints === 'number'
                    ? Number(Math.max(0, b.maxPoints - b.weightedPoints).toFixed(1))
                    : 0;
                return (
                  <div key={b.label} className="space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between text-xs gap-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                        {shortLabel(b.label)}
                      </span>
                      <span
                        className={`font-bold shrink-0 text-[11px] ${
                          lost > 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {lost > 0 ? `−${lost} pts` : 'Full'}
                      </span>
                    </div>
                    <ProgressBar progress={b.score} color={scoreColor(b.score)} />
                  </div>
                );
              })}
            </div>

            {/* Subtle toggle for formula & Re-Check button */}
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowFormula((v) => !v)}
                className="text-[11px] font-medium text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 inline-flex items-center gap-1 cursor-pointer"
              >
                {showFormula ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {showFormula ? 'Hide formula' : 'How this score was calculated'}
              </button>
              <Button size="sm" variant="secondary" icon={RefreshCw} onClick={handleRecheck}>
                Re-Check Updated Resume
              </Button>
            </div>

            {showFormula && (
              <p className="mt-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-600 dark:text-slate-300 break-words">
                {activeCheck.formula}
              </p>
            )}
          </Card>

          {/* Main Actionable Section: Exact Words & Lines Hurting Your Score */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  What to Fix ({allFixes.length})
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Each card shows the exact line or word lowering your score and 2–3 better versions you can copy straight into your resume.
                </p>
              </div>

              {allFixes.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {FILTER_OPTIONS.map((opt) => {
                    const count =
                      opt.key === 'all'
                        ? allFixes.length
                        : allFixes.filter((f) => f.kind === opt.key).length;
                    if (opt.key !== 'all' && count === 0) return null;
                    const active = fixFilter === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setFixFilter(opt.key)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {opt.label} ({count})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {allFixes.length === 0 ? (
              <Card>
                {pointsLost > 0 ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <span className="text-slate-700 dark:text-slate-300">
                      This saved check was created before line-by-line suggestions were added. Re-upload your resume above to see the exact lines to fix with 2–3 replacement options each.
                    </span>
                    <Button size="sm" variant="primary" icon={RefreshCw} onClick={handleRecheck}>
                      Re-Upload & Scan
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                    No weak lines or missing items found — your resume looks great!
                  </div>
                )}
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredFixes.map((fix, idx) => (
                  <Card key={fix.id || `${fix.section}-${idx}`} className="p-5 space-y-4">
                    {/* Card top row: Section + Issue + Severity */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="neutral">{fix.section}</Badge>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {fix.issueLabel}
                        </span>
                      </div>
                      <Badge
                        variant={
                          fix.severity === 'high'
                            ? 'danger'
                            : fix.severity === 'medium'
                            ? 'warning'
                            : 'neutral'
                        }
                      >
                        {fix.severity === 'high'
                          ? 'High Impact'
                          : fix.severity === 'medium'
                          ? 'Medium Impact'
                          : 'Quick Polish'}
                      </Badge>
                    </div>

                    {/* Exact line / word in user's resume */}
                    <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-500/25 px-4 py-3 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                        Currently in your resume
                      </div>
                      <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed break-words">
                        <HighlightedOriginal text={fix.originalText} highlight={fix.highlightWord} />
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 pt-0.5">
                        {fix.whyItHurts}
                      </p>
                    </div>

                    {/* 2–3 Clean Copyable Replacement Options */}
                    <div className="space-y-2">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                        <ArrowRight className="w-3.5 h-3.5" />
                        Replace with one of these
                      </div>
                      <div className="space-y-2">
                        {(fix.replacements || []).map((opt, oIdx) => (
                          <div
                            key={oIdx}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-colors"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-400">
                                Option {oIdx + 1} · {opt.label}
                              </span>
                              <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line break-words">
                                {opt.text}
                              </p>
                            </div>
                            <CopyOptionButton text={opt.text} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Calm Collapsible Technical Drawers (Hidden by default so page stays simple) */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setOpenDrawer((d) => (d === 'breakdown' ? null : 'breakdown'))}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-2 transition-colors cursor-pointer ${
                  openDrawer === 'breakdown'
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-300 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/40'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800'
                }`}
              >
                {openDrawer === 'breakdown' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                Score Breakdown & 95+ Plan (−{pointsLost} pts)
              </button>

              <button
                type="button"
                onClick={() => setOpenDrawer((d) => (d === 'audit' ? null : 'audit'))}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-2 transition-colors cursor-pointer ${
                  openDrawer === 'audit'
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-300 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/40'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800'
                }`}
              >
                {openDrawer === 'audit' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                Keywords & ATS Checklist ({passedChecksCount}/{totalChecksCount} passed)
              </button>
            </div>

            {openDrawer === 'breakdown' && (
              <Card className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Where Your {pointsLost} Missing Points Were Cut
                </h3>
                {deductions.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Re-upload this resume to generate the category-by-category deduction report.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {deductions.map((d) => (
                      <div
                        key={d.category}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-900 dark:text-white">{d.category}</span>
                          <span
                            className={`font-bold shrink-0 ${
                              d.lostPoints > 0
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {d.lostPoints > 0 ? `−${d.lostPoints} pts` : 'Full'}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {d.earnedPoints} / {d.maxPoints} pts · {d.section}
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300">{d.whyLost}</p>
                      </div>
                    ))}
                  </div>
                )}

                {improvementPlan.length > 0 && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Priority Order to Reach {goalScore}+
                    </h4>
                    <ol className="space-y-2">
                      {improvementPlan.map((step, i) => (
                        <li
                          key={i}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
                        >
                          <span className="text-slate-800 dark:text-slate-200">
                            <strong>#{i + 1}</strong> {step.title}
                          </span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-semibold shrink-0">
                            Up to +{step.potentialGain} pts
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </Card>
            )}

            {openDrawer === 'audit' && (
              <Card className="space-y-5">
                {activeCheck.hrVerdictReason && (
                  <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5">
                    <strong className="text-slate-900 dark:text-white">HR Screen Verdict:</strong>{' '}
                    {activeCheck.hrVerdictReason}
                    {activeCheck.isRoleBenchmarked && activeCheck.benchmarkRole && (
                      <span className="text-slate-500">
                        {' '}
                        (Benchmarked vs. standard {activeCheck.benchmarkRole} expectations — paste a specific JD for exact employer matching.)
                      </span>
                    )}
                  </p>
                )}

                {(activeCheck.matchedKeywords?.length > 0 || activeCheck.missingKeywords?.length > 0) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-2">
                        Matched Skills ({activeCheck.matchedKeywords?.length || 0})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(activeCheck.matchedKeywords || []).length > 0 ? (
                          activeCheck.matchedKeywords.map((kw) => (
                            <Badge key={kw} variant="success">{kw}</Badge>
                          ))
                        ) : (
                          <span className="text-xs text-slate-500">None yet</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-2">
                        Missing Skills ({activeCheck.missingKeywords?.length || 0})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(activeCheck.hrAudit?.requiredMissing || []).map((kw) => (
                          <Badge key={`req-${kw}`} variant="danger">{kw} (Must-have)</Badge>
                        ))}
                        {(activeCheck.hrAudit?.preferredMissing || activeCheck.missingKeywords || [])
                          .filter((kw) => !(activeCheck.hrAudit?.requiredMissing || []).includes(kw))
                          .map((kw) => (
                            <Badge key={`pref-${kw}`} variant="warning">{kw}</Badge>
                          ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Commercial HR Screening Audits */}
                {activeCheck.hrAudit && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                    <div className={`p-3 rounded-xl border ${activeCheck.hrAudit.titleMatch?.matched ? 'bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/15 dark:border-emerald-500/25' : 'bg-amber-50/60 border-amber-200 dark:bg-amber-950/15 dark:border-amber-500/30'}`}>
                      <div className="font-bold text-slate-900 dark:text-white text-[11px]">Job Title Match</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{activeCheck.hrAudit.titleMatch?.label}</div>
                    </div>
                    <div className={`p-3 rounded-xl border ${activeCheck.hrAudit.experienceCheck?.passed ? 'bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/15 dark:border-emerald-500/25' : 'bg-amber-50/60 border-amber-200 dark:bg-amber-950/15 dark:border-amber-500/30'}`}>
                      <div className="font-bold text-slate-900 dark:text-white text-[11px]">Experience Years</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{activeCheck.hrAudit.experienceCheck?.detail}</div>
                    </div>
                    <div className={`p-3 rounded-xl border ${(activeCheck.hrAudit.skillsListOnly?.length || 0) <= 2 ? 'bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/15 dark:border-emerald-500/25' : 'bg-amber-50/60 border-amber-200 dark:bg-amber-950/15 dark:border-amber-500/30'}`}>
                      <div className="font-bold text-slate-900 dark:text-white text-[11px]">Proof-of-Use (Anti-Stuffing)</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                        {activeCheck.hrAudit.proofRate ?? 0}% of matched skills backed by Experience/Projects
                        {(activeCheck.hrAudit.skillsListOnly?.length || 0) > 0 && ` · Skills-only: ${activeCheck.hrAudit.skillsListOnly.slice(0, 3).join(', ')}`}
                      </div>
                    </div>
                    <div className={`p-3 rounded-xl border ${activeCheck.hrAudit.writingQuality?.cleanWriting ? 'bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/15 dark:border-emerald-500/25' : 'bg-amber-50/60 border-amber-200 dark:bg-amber-950/15 dark:border-amber-500/30'}`}>
                      <div className="font-bold text-slate-900 dark:text-white text-[11px]">HR Writing Quality</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                        {activeCheck.hrAudit.writingQuality?.cleanWriting
                          ? 'No pronouns, clichés, repeated verbs, or walls of text.'
                          : [
                              activeCheck.hrAudit.writingQuality?.firstPersonCount > 0 && `${activeCheck.hrAudit.writingQuality.firstPersonCount} pronoun(s)`,
                              activeCheck.hrAudit.writingQuality?.clichesFound?.length > 0 && `${activeCheck.hrAudit.writingQuality.clichesFound.length} buzzword(s)`,
                              activeCheck.hrAudit.writingQuality?.repeatedVerbs?.length > 0 && `Repeated: ${activeCheck.hrAudit.writingQuality.repeatedVerbs[0]}`,
                              activeCheck.hrAudit.writingQuality?.longBulletCount > 0 && `${activeCheck.hrAudit.writingQuality.longBulletCount} long bullet(s)`,
                            ].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                  </div>
                )}

                {/* File Layout & Table Safety Audit */}
                {activeCheck.layoutAudit && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider">
                        File Layout &amp; Table Check ({String(activeCheck.layoutAudit.format || '').toUpperCase()} · {activeCheck.layoutAudit.pageCount || 1}p)
                      </span>
                      <Badge
                        variant={
                          activeCheck.layoutAudit.layoutRisk === 'low'
                            ? 'success'
                            : activeCheck.layoutAudit.layoutRisk === 'medium'
                            ? 'warning'
                            : 'danger'
                        }
                      >
                        {activeCheck.layoutAudit.layoutRisk === 'low' ? 'Clean Layout' : activeCheck.layoutAudit.layoutRisk === 'medium' ? 'Minor Risk' : 'High Risk'}
                      </Badge>
                    </div>
                    {(activeCheck.layoutAudit.warnings || []).length > 0 ? (
                      <ul className="space-y-1 text-[11px] text-amber-800 dark:text-amber-300">
                        {activeCheck.layoutAudit.warnings.map((w, idx) => <li key={idx}>• {w}</li>)}
                      </ul>
                    ) : (
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                        No multi-column, table, text box, or hidden header/footer hazards detected.
                      </p>
                    )}
                  </div>
                )}

                {/* Employer Knockout Rules Simulator */}
                {Array.isArray(activeCheck.knockoutChecks) && activeCheck.knockoutChecks.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Simulated Employer Knockout Gates (Workday / Greenhouse / Lever)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {activeCheck.knockoutChecks.map((k, idx) => (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-lg border flex items-start justify-between gap-2 ${
                            k.status === 'PASS'
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-500/25'
                              : k.status === 'WARN'
                              ? 'bg-amber-50/60 dark:bg-amber-950/15 border-amber-200 dark:border-amber-500/30'
                              : 'bg-rose-50/60 dark:bg-rose-950/15 border-rose-200 dark:border-rose-500/30'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 dark:text-slate-100">{k.label}</div>
                            <div className="text-[11px] text-slate-600 dark:text-slate-400 break-words">{k.detail}</div>
                          </div>
                          <Badge variant={k.status === 'PASS' ? 'success' : k.status === 'WARN' ? 'warning' : 'danger'}>
                            {k.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    Detected Sections ({activeCheck.sectionInventory?.length || 0}) · {activeCheck.stats?.wordCount ?? 0} words · {activeCheck.stats?.quantifiedBulletCount ?? 0}/{activeCheck.stats?.bulletCount ?? 0} bullets with numbers
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(activeCheck.sectionInventory || []).map((sec, idx) => (
                      <Badge key={`${sec}-${idx}`} variant="neutral">{sec}</Badge>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {(activeCheck.checks || []).map((c, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-lg border flex items-start gap-2 ${
                        c.passed
                          ? 'bg-emerald-50/60 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-500/25'
                          : 'bg-rose-50/60 dark:bg-rose-950/15 border-rose-200 dark:border-rose-500/25'
                      }`}
                    >
                      {c.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{c.label}</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 break-words">{c.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Simple Comparison Table */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Compare Checked Resumes ({checks.length})
          </h3>
          <span className="text-[11px] text-slate-500">Click any row to view its fixes</span>
        </div>

        {checks.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-6">
            Upload your first resume above to see your score and exact line-by-line fixes.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="py-2 pr-3">Resume</th>
                  <th className="py-2 pr-3">Role / Mode</th>
                  <th className="py-2 pr-3 text-right">Score</th>
                  <th className="py-2 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {checks.map((row) => {
                  const isActive = activeCheck?._id === row._id;
                  return (
                    <tr
                      key={row._id}
                      onClick={() => {
                        setActiveCheck(row);
                        setFixFilter('all');
                      }}
                      className={`cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-indigo-50/70 dark:bg-indigo-500/10'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-900/60'
                      }`}
                    >
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white max-w-[240px] truncate">
                        {row.filename}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Badge variant={row.mode === 'jd-matched' ? 'primary' : 'neutral'}>
                            {row.mode === 'jd-matched' ? 'JD' : 'Base'}
                          </Badge>
                          <span className="truncate max-w-[160px]">{row.targetRole || 'General'}</span>
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-right font-extrabold text-indigo-600 dark:text-indigo-400">
                        {row.overallScore}/100
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(row._id);
                          }}
                          title="Delete score check"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
