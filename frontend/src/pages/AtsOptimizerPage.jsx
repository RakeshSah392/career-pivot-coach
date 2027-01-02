import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  Download,
  Gauge,
  Search,
  Sparkles,
  FileWarning,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { atsApi } from '../api/client.js';
import { Card, Button, Badge, ProgressBar, Alert, AnimatedNumber } from '../components/UI.jsx';

const shortLabel = (label = '') => {
  const l = label.toLowerCase();
  if (l.includes('keyword')) return 'Keywords';
  if (l.includes('semantic')) return 'Relevance';
  if (l.includes('impact')) return 'Impact';
  if (l.includes('format')) return 'Format';
  return label;
};

const CopyButton = ({ text, label = 'Copy Suggestion' }) => {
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
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer shrink-0 ${
        copied
          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40'
          : 'bg-white text-slate-700 border-slate-300 hover:border-indigo-500 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
      }`}
    >
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      {copied ? 'Copied!' : label}
    </button>
  );
};

/**
 * Download the section-wise advisory checklist as a clean Markdown file.
 * Never alters or overwrites the user's original resume file.
 */
const downloadActionGuide = (report) => {
  const lines = [
    `# Section-Wise Resume Review Guide`,
    `- **Resume:** ${report.filename}`,
    `- **Target Role:** ${report.targetRole}${report.targetCompany ? ` at ${report.targetCompany}` : ''}`,
    `- **Deterministic ATS Score:** ${report.atsScore.overallScore}/100 (${report.atsScore.grade})`,
    `- **Formula:** ${report.atsScore.formula}`,
    `- **Summary:** ${report.summary.keepCount} No Change Needed · ${report.summary.updateCount} Update Recommended · ${report.summary.missingCount} Missing Section(s)`,
    ``,
  ];

  for (const sec of report.sectionReviews) {
    lines.push(`## ${sec.heading} — [${sec.verdictLabel}]`);
    lines.push(sec.reason);
    if (sec.keywordsToAdd?.length > 0) {
      lines.push(`- **Keywords to add:** ${sec.keywordsToAdd.join(', ')}`);
    }
    if (sec.offTopicNotes?.length > 0) {
      lines.push(`- **Off-topic skills flagged:** ${sec.offTopicNotes.join(', ')}`);
    }
    for (const sug of sec.suggestions || []) {
      lines.push(`- **${sug.target}:** ${sug.action} — ${sug.suggestionText}`);
    }
    if (sec.copyableExample) {
      lines.push(`- **Suggested example:**`);
      lines.push(`> ${sec.copyableExample}`);
    }
    lines.push(``);
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `resume-section-guide-${(report.targetRole || 'review').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

export const AtsOptimizerPage = () => {
  const { candidate, email } = useAuth();
  const fileInputRef = useRef(null);
  const resultsRef = useRef(null);

  // Step 1: Uploaded resume (local file overrides saved profile resume without mutating it)
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  // Step 2: Preferred Role & Job Description
  const [targetRole, setTargetRole] = useState(candidate?.targetRole || '');
  const [company, setCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [consentToAi, setConsentToAi] = useState(false);

  // Step 3–5: Non-destructive section-wise review output
  const [scanning, setScanning] = useState(false);
  const [report, setReport] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Clean view & interactive progress controls
  const [sectionFilter, setSectionFilter] = useState('all'); // 'all' | 'UPDATE' | 'MISSING' | 'KEEP'
  const [expandedKeepIds, setExpandedKeepIds] = useState({});
  const [checkedSectionIds, setCheckedSectionIds] = useState({});
  const [showFormula, setShowFormula] = useState(false);
  const [showKeywords, setShowKeywords] = useState(false);

  // Seed Target Role from profile ONLY once so clearing stays empty.
  const candidateTargetRole = candidate?.targetRole || '';
  const hasSeededRoleRef = useRef(false);
  useEffect(() => {
    if (candidateTargetRole && !hasSeededRoleRef.current) {
      hasSeededRoleRef.current = true;
      setTargetRole((prev) => prev || candidateTargetRole);
    }
  }, [candidateTargetRole]);

  const savedResumeAvailable = Boolean(candidate?.resume?.extractedText);
  const readyToScan = Boolean(selectedFile) || savedResumeAvailable;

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
    setReport(null);
  };

  const clearSelectedFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const f = e.dataTransfer?.files?.[0];
    if (f) pickFile(f);
  };

  const handleScan = async (e) => {
    e.preventDefault();
    if (!readyToScan) {
      setErrorMsg('Step 1 required: upload your PDF or TXT resume first.');
      return;
    }
    if (targetRole.trim().length < 2) {
      setErrorMsg('Step 2 required: enter your preferred target role.');
      return;
    }
    if (jobDescription.trim().length < 30) {
      setErrorMsg('Step 2 required: paste the full job description (at least 30 characters).');
      return;
    }

    setScanning(true);
    setErrorMsg('');
    setReport(null);

    try {
      let payload;
      if (selectedFile) {
        const fd = new FormData();
        fd.append('resume', selectedFile);
        fd.append('targetRole', targetRole.trim());
        fd.append('company', company.trim());
        fd.append('jobDescription', jobDescription.trim());
        fd.append('consentToAiProcessing', String(consentToAi));
        payload = fd;
      } else {
        payload = {
          targetRole: targetRole.trim(),
          company: company.trim(),
          jobDescription: jobDescription.trim(),
          consentToAiProcessing: consentToAi,
        };
      }

      const res = await atsApi.sectionReview(email, payload);
      if (res?.data) {
        setReport(res.data);
        setSectionFilter('all');
        setExpandedKeepIds({});
        setCheckedSectionIds({});
        setShowFormula(false);
        setShowKeywords(false);
        setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to scan and compare your resume.');
    } finally {
      setScanning(false);
    }
  };

  const actionableSections = report
    ? report.sectionReviews.filter((s) => s.status !== 'KEEP')
    : [];
  const completedEditsCount = actionableSections.filter((s) => checkedSectionIds[s.id]).length;
  const visibleSections = report
    ? sectionFilter === 'all'
      ? report.sectionReviews
      : report.sectionReviews.filter((s) => s.status === sectionFilter)
    : [];

  return (
    <div className="max-w-5xl mx-auto py-6 space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/75 dark:border-white/[0.08]">
        <div>
          <h1 className="text-2xl font-bold text-[#080808] dark:text-white tracking-tight flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-[#269BFF] dark:text-[#00E5E5]" />
            <span className="liquid-gradient-text">Section-Wise</span> Resume Advisor
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Read-only review comparing each resume section against your target job — sections that already fit are marked &ldquo;No Change Needed&rdquo;.
          </p>
        </div>

        <Link to="/ats-checker" className="shrink-0">
          <Button size="sm" variant="outline" icon={Gauge}>
            ATS Score Checker
          </Button>
        </Link>
      </div>

      {/* Clear 5-Step Flow Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
        {[
          { step: '1', label: 'Upload Resume', done: readyToScan },
          { step: '2', label: 'Role & JD', done: targetRole.trim().length >= 2 && jobDescription.trim().length >= 30 },
          { step: '3', label: 'Scan Verbatim', done: Boolean(report) },
          { step: '4', label: 'Compare vs JD', done: Boolean(report) },
          { step: '5', label: 'Section Advice', done: Boolean(report) },
        ].map((s) => (
          <div
            key={s.step}
            className={`px-3 py-2 rounded-xl border flex items-center gap-2 font-semibold transition-all ${
              s.done
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                : 'liquid-surface text-slate-600 dark:text-slate-400'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold shrink-0 ${
                s.done ? 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white' : 'bg-slate-200/80 text-slate-700 dark:bg-white/[0.08] dark:text-slate-300'
              }`}
            >
              {s.step}
            </span>
            <span className="truncate">{s.label}</span>
          </div>
        ))}
      </div>

      {errorMsg && <Alert type="danger" message={errorMsg} />}

      {/* Steps 1 & 2 Form */}
      <Card>
        <form onSubmit={handleScan} className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Step 1: Upload Resume */}
            <div className="lg:col-span-5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  1. Upload Resume (PDF / TXT)
                </span>
                <Badge variant={readyToScan ? 'success' : 'warning'}>
                  {selectedFile ? 'Custom File' : savedResumeAvailable ? 'Profile Loaded' : 'Required'}
                </Badge>
              </div>

              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative flex-1 min-h-[176px] rounded-xl border-2 border-dashed p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  dragActive
                    ? 'border-indigo-500 bg-indigo-500/10'
                    : readyToScan
                    ? 'border-emerald-400/70 bg-emerald-50/40 dark:bg-emerald-950/15 hover:border-emerald-500'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/50 hover:border-indigo-400'
                }`}
              >
                {selectedFile && (
                  <button
                    type="button"
                    onClick={clearSelectedFile}
                    title={savedResumeAvailable ? 'Revert to saved profile resume' : 'Clear selected file'}
                    className="absolute top-2.5 right-2.5 p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                  onChange={(e) => pickFile(e.target.files?.[0])}
                  className="hidden"
                />

                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center mb-2.5 ${
                    readyToScan
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                      : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400'
                  }`}
                >
                  {readyToScan ? <CheckCircle2 className="w-6 h-6" /> : <UploadCloud className="w-6 h-6" />}
                </div>

                {readyToScan ? (
                  <>
                    <p className="text-xs font-bold text-slate-900 dark:text-white break-words px-2">
                      {selectedFile ? selectedFile.name : candidate.resume.originalName}
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 break-words px-2">
                      {selectedFile
                        ? `${(selectedFile.size / 1024).toFixed(1)} KB · Selected for scan`
                        : `${candidate.resume.parsedMeta?.wordCount || 0} words · Loaded from profile`}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Click or drop to scan a different file
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      Drop your PDF or TXT resume here
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Parsed read-only — original file is untouched
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Step 2: Preferred Role & JD */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  2. Preferred Role &amp; Job Description
                </span>
                <Badge variant="primary">Read-Only Scan</Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Preferred Role * (e.g. MERN Stack Developer)"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Company (optional)"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <textarea
                rows={5}
                required
                placeholder="Paste the complete target Job Description here (minimum 30 characters)..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="flex-1 w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={consentToAi}
                onChange={(e) => setConsentToAi(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 accent-indigo-600"
              />
              Include optional anonymized AI recruiter notes per section
            </label>

            <Button type="submit" size="md" isLoading={scanning} icon={Search}>
              Scan &amp; Review Sections
            </Button>
          </div>
        </form>
      </Card>

      {/* Step 5: Section-Wise Review Results */}
      {report && (
        <div ref={resultsRef} className="space-y-6 animate-fade-in-up">
          {/* Single Clean Overview Card (merged score bars + collapsible formula) */}
          <Card className="border-slate-200 dark:border-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="success">
                    <ShieldCheck className="w-3 h-3 inline mr-1" /> Read-Only Review
                  </Badge>
                  <Badge variant="purple">{report.atsScore.grade}</Badge>
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white break-words">
                  {report.filename} vs. {report.targetRole}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {report.summary.keepCount} No Change Needed · {report.summary.updateCount} Update Recommended · {report.summary.missingCount} Missing
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="text-center px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">ATS Score</div>
                  <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                    <AnimatedNumber value={report.atsScore.overallScore} suffix="/100" />
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Download}
                  onClick={() => downloadActionGuide(report)}
                >
                  Download Guide (.md)
                </Button>
              </div>
            </div>

            {/* Single Unified 4-Bar Score Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
              {(report.atsScore.scoreBreakdown || []).map((f) => {
                const lost =
                  typeof f.lostPoints === 'number'
                    ? f.lostPoints
                    : typeof f.maxPoints === 'number'
                    ? Number(Math.max(0, f.maxPoints - f.weightedPoints).toFixed(1))
                    : 0;
                return (
                  <div key={f.label} className="space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between text-xs gap-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                        {shortLabel(f.label)}
                      </span>
                      <span
                        className={`text-[11px] font-bold shrink-0 ${
                          lost > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {lost > 0 ? `−${lost} pts` : 'Full'}
                      </span>
                    </div>
                    <ProgressBar
                      progress={f.score}
                      color={f.score >= 75 ? 'emerald' : f.score >= 50 ? 'amber' : 'rose'}
                    />
                  </div>
                );
              })}
            </div>

            {/* Subtle Toggles for Formula & Keyword Summary */}
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setShowFormula((v) => !v)}
                  className="text-[11px] font-medium text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 inline-flex items-center gap-1 cursor-pointer"
                >
                  {showFormula ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  {showFormula ? 'Hide formula' : 'How this score was calculated'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowKeywords((v) => !v)}
                  className="text-[11px] font-medium text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 inline-flex items-center gap-1 cursor-pointer"
                >
                  {showKeywords ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  {showKeywords
                    ? 'Hide JD keywords'
                    : `Keywords (${report.matchedKeywords.length} matched · ${report.missingKeywords.length} missing)`}
                </button>
              </div>

              {actionableSections.length > 0 && (
                <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-400">
                  Checklist: {completedEditsCount}/{actionableSections.length} edits done
                </span>
              )}
            </div>

            {showFormula && (
              <p className="mt-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-600 dark:text-slate-300 break-words">
                {report.atsScore.formula}
              </p>
            )}

            {showKeywords && (
              <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1.5">
                    Matched ({report.matchedKeywords.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {report.matchedKeywords.length > 0 ? (
                      report.matchedKeywords.map((kw) => <Badge key={kw} variant="success">{kw}</Badge>)
                    ) : (
                      <span className="text-xs text-slate-500">None yet</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1.5">
                    Missing ({report.missingKeywords.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {report.missingKeywords.length > 0 ? (
                      report.missingKeywords.map((kw) => <Badge key={kw} variant="warning">{kw}</Badge>)
                    ) : (
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">All covered!</span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* SECTION-BY-SECTION ADVISORY CARDS */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Section-by-Section Advice ({report.sectionReviews.length})
              </h2>

              {/* Filter Chips */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: 'all', label: `All (${report.sectionReviews.length})` },
                  { key: 'UPDATE', label: `Needs Update (${report.summary.updateCount})` },
                  { key: 'MISSING', label: `Missing (${report.summary.missingCount})` },
                  { key: 'KEEP', label: `No Change Needed (${report.summary.keepCount})` },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSectionFilter(opt.key)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                      sectionFilter === opt.key
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {visibleSections.length === 0 ? (
              <Card>
                <p className="text-xs text-slate-500 text-center py-4">
                  No sections match this filter.
                </p>
              </Card>
            ) : (
              visibleSections.map((sec) => {
                const isKeep = sec.status === 'KEEP';
                const isMissing = sec.status === 'MISSING';
                const isDone = Boolean(checkedSectionIds[sec.id]);
                const isKeepExpanded = Boolean(expandedKeepIds[sec.id]);

                // Compact collapsed row for "No Change Needed" sections
                if (isKeep && !isKeepExpanded) {
                  return (
                    <div
                      key={sec.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 border-l-4 border-l-emerald-500 bg-white dark:bg-slate-900 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{sec.heading}</h3>
                          <Badge variant="success">
                            <CheckCircle2 className="w-3 h-3" /> {sec.verdictLabel}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{sec.reason}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedKeepIds((p) => ({ ...p, [sec.id]: true }))}
                        className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        View original <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                }

                return (
                  <Card
                    key={sec.id}
                    className={`space-y-4 border-l-4 transition-opacity ${
                      isDone ? 'opacity-70' : ''
                    } ${
                      isKeep
                        ? 'border-l-emerald-500 border-slate-200 dark:border-slate-800'
                        : isMissing
                        ? 'border-l-rose-500 border-rose-200 dark:border-rose-500/30 bg-rose-50/25 dark:bg-rose-950/10'
                        : 'border-l-amber-500 border-amber-200 dark:border-amber-500/30 bg-amber-50/20 dark:bg-amber-950/10'
                    }`}
                  >
                    {/* Section Title, Verdict & Done Checkbox */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className={`text-base font-bold text-slate-900 dark:text-white ${isDone ? 'line-through' : ''}`}>
                            {sec.heading}
                          </h3>
                          <Badge variant={isKeep ? 'success' : isMissing ? 'danger' : 'warning'}>
                            {isKeep ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : isMissing ? (
                              <FileWarning className="w-3.5 h-3.5" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5" />
                            )}
                            {sec.verdictLabel}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{sec.reason}</p>
                      </div>

                      {isKeep ? (
                        <button
                          type="button"
                          onClick={() => setExpandedKeepIds((p) => ({ ...p, [sec.id]: false }))}
                          className="text-[11px] font-semibold text-slate-500 hover:text-indigo-600 inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          Collapse <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-[11px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer shrink-0 select-none">
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() =>
                              setCheckedSectionIds((p) => ({ ...p, [sec.id]: !p[sec.id] }))
                            }
                            className="accent-emerald-600 rounded cursor-pointer"
                          />
                          {isDone ? 'Done editing' : 'Mark done'}
                        </label>
                      )}
                    </div>

                    {/* Original Verbatim Text (read-only) */}
                    {sec.originalText && (
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                          Your Current {sec.heading} (Unchanged)
                        </div>
                        <pre className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
                          {sec.originalText}
                        </pre>
                      </div>
                    )}

                    {/* Missing Keywords specifically for this section */}
                    {sec.keywordsToAdd?.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 mr-1">
                          Add to this section:
                        </span>
                        {sec.keywordsToAdd.map((kw) => (
                          <Badge key={kw} variant="warning">+ {kw}</Badge>
                        ))}
                      </div>
                    )}

                    {/* Off-topic gentle note (never auto-deleted) */}
                    {sec.offTopicNotes?.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 mr-1">
                          Optional to remove (off-topic):
                        </span>
                        {sec.offTopicNotes.map((sk) => (
                          <Badge key={sk} variant="danger">{sk}</Badge>
                        ))}
                      </div>
                    )}

                    {/* Specific Actionable Suggestions */}
                    {sec.suggestions?.length > 0 && (
                      <div className="space-y-2">
                        {sec.suggestions.map((sug, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-lg bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-slate-900 dark:text-white">{sug.target}</span>
                              <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">
                                → {sug.action}
                              </span>
                            </div>
                            <p className="text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                              {sug.suggestionText}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Optional Copyable Example */}
                    {sec.copyableExample && (
                      <div className="p-3 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/25 border border-indigo-200 dark:border-indigo-500/30 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-indigo-800 dark:text-indigo-300">
                            Ready-to-Copy Updated {sec.heading} Example
                          </span>
                          <CopyButton text={sec.copyableExample} />
                        </div>
                        <p className="text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
                          {sec.copyableExample}
                        </p>
                      </div>
                    )}
                  </Card>
                );
              })
            )}
          </div>

          {/* CTA to re-check updated resume in dedicated ATS Score Checker */}
          <Card className="border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/50 dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Done editing your resume?
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Upload the updated version into the ATS Score Checker to compare your before &amp; after score side-by-side.
              </p>
            </div>
            <Link to="/ats-checker" className="shrink-0">
              <Button size="sm" icon={ArrowRight}>
                Re-Check Score in ATS Checker
              </Button>
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
};
