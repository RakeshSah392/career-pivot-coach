import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Shield,
  FileCheck,
  Trash2,
  Copy,
  Check,
  Gauge,
  BarChart2,
  Sparkles,
  User,
  Layers,
  Maximize2,
  Minimize2,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { candidateApi } from '../api/client.js';
import { Card, Button, Badge, ProgressBar, Alert, AnimatedNumber } from '../components/UI.jsx';

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const formatFileType = (mime = '', name = '') => {
  if (mime === 'application/pdf' || name.toLowerCase().endsWith('.pdf')) return 'PDF';
  if (mime === DOCX_MIME || name.toLowerCase().endsWith('.docx')) return 'DOCX';
  if (mime === 'text/plain' || name.toLowerCase().endsWith('.txt')) return 'TXT';
  return 'Document';
};

const formatDate = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

const scoreColor = (score) => {
  if (score >= 85) return 'emerald';
  if (score >= 65) return 'amber';
  return 'rose';
};

/**
 * Resume Upload & ATS Readability Check (`/resume`).
 * Shows the exact plain text an ATS extracts, verifies contact/sections/formatting,
 * detects skills with 1-click sync to Profile, and saves the master resume once
 * for Skill Gap Analysis, Resume Advisor, and Mock Interviews.
 */
export const ResumeUploadPage = () => {
  const { candidate, email, refreshProfile } = useAuth();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [syncingSkills, setSyncingSkills] = useState(false);

  const [diagnostics, setDiagnostics] = useState(null);
  const [loadingDiagnostics, setLoadingDiagnostics] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [copiedText, setCopiedText] = useState(false);
  const [expandPreview, setExpandPreview] = useState(false);

  const currentResume = candidate?.resume;
  const hasResume = Boolean(currentResume?.extractedText);

  const loadDiagnostics = useCallback(async () => {
    if (!email || !hasResume) {
      setDiagnostics(null);
      return;
    }
    setLoadingDiagnostics(true);
    try {
      const res = await candidateApi.getResumeMeta(email);
      if (res?.data?.diagnostics) {
        setDiagnostics(res.data.diagnostics);
      }
    } catch (err) {
      console.warn('Could not load resume readability report:', err.message);
    } finally {
      setLoadingDiagnostics(false);
    }
  }, [email, hasResume]);

  useEffect(() => {
    loadDiagnostics();
  }, [loadDiagnostics]);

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
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileSelected(file);
  };

  const handleFileSelected = (file) => {
    setErrorMsg('');
    setSuccessMsg('');
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isDocx = file.type === DOCX_MIME || file.name.toLowerCase().endsWith('.docx');
    const isTxt = file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt');

    if (!isPdf && !isDocx && !isTxt) {
      setErrorMsg('Only text-based PDF, Word (.docx), and plain-text (.txt) resumes are supported.');
      setSelectedFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('File exceeds the 5 MB limit. Please upload a smaller file.');
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await candidateApi.uploadResume(email, selectedFile);
      const payload = res?.data || res;
      if (payload?.diagnostics) {
        setDiagnostics(payload.diagnostics);
      }
      await refreshProfile();
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSuccessMsg(
        `Saved "${payload.originalName}" — ${payload.parsedMeta?.wordCount || 0} words extracted cleanly.`
      );
    } catch (err) {
      setErrorMsg(err.message || 'Resume upload and parsing failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteResume = async () => {
    if (!hasResume) return;
    if (!window.confirm('Remove your saved master resume from your profile?')) return;
    setDeleting(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await candidateApi.deleteResume(email);
      setDiagnostics(null);
      await refreshProfile();
      setSuccessMsg('Saved resume removed. Upload a new resume whenever you are ready.');
    } catch (err) {
      setErrorMsg(err.message || 'Could not remove saved resume.');
    } finally {
      setDeleting(false);
    }
  };

  const existingSkillSet = new Set((candidate?.skills || []).map((s) => s.toLowerCase().trim()));
  const detectedSkills = diagnostics?.detectedSkills || [];
  const newSkillsToSync = detectedSkills.filter((s) => !existingSkillSet.has(s.toLowerCase().trim()));

  const handleSyncSkills = async () => {
    if (newSkillsToSync.length === 0) return;
    setSyncingSkills(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const merged = [...(candidate?.skills || []), ...newSkillsToSync];
      await candidateApi.updateProfile(email, { skills: merged });
      await refreshProfile();
      setSuccessMsg(`Added ${newSkillsToSync.length} detected skill(s) to your profile.`);
    } catch (err) {
      setErrorMsg(err.message || 'Could not sync skills to profile.');
    } finally {
      setSyncingSkills(false);
    }
  };

  const handleCopyText = async () => {
    const text = currentResume?.extractedText || '';
    if (!text) return;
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
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 1800);
  };

  const passedChecks = (diagnostics?.checks || []).filter((c) => c.passed).length;
  const totalChecks = (diagnostics?.checks || []).length;
  const readabilityScore = diagnostics?.readabilityScore ?? 0;

  return (
    <div className="max-w-5xl mx-auto py-6 space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/75 dark:border-white/[0.08]">
        <div>
          <h1 className="text-2xl font-bold text-[#080808] dark:text-white tracking-tight flex items-center gap-2.5">
            <FileText className="w-6 h-6 text-[#269BFF] dark:text-[#00E5E5]" />
            <span className="liquid-gradient-text">Resume Upload</span> &amp; Readability Check
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            See the exact plain text an ATS reads from your file — and save your master resume once for all tools.
          </p>
        </div>
        <div className="self-start sm:self-auto">
          <Badge variant={hasResume ? 'success' : 'warning'}>
            {hasResume ? 'Master Resume Ready' : 'Not Uploaded Yet'}
          </Badge>
        </div>
      </div>

      {errorMsg && <Alert type="danger" message={errorMsg} />}
      {successMsg && <Alert type="success" message={successMsg} />}

      {/* Upload Dropzone */}
      <Card>
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-7 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-indigo-500 bg-indigo-500/10'
              : selectedFile
              ? 'border-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/15'
              : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400 bg-slate-50/80 dark:bg-slate-950/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFileSelected(f);
            }}
            className="hidden"
          />

          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 ${
              selectedFile
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400'
            }`}
          >
            {selectedFile ? <FileCheck className="w-6 h-6" /> : <UploadCloud className="w-6 h-6" />}
          </div>

          <h3 className="text-sm font-semibold text-slate-900 dark:text-white break-all">
            {selectedFile
              ? selectedFile.name
              : hasResume
              ? 'Drop a new PDF, DOCX, or TXT to replace your saved resume'
              : 'Click to upload or drag and drop your resume'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Text-based PDF, Word (.docx), or plain-text (.txt), up to 5 MB.
          </p>

          {selectedFile && (
            <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
              {(selectedFile.size / 1024).toFixed(1)} KB selected · Ready to scan
            </div>
          )}
        </div>

        {selectedFile && (
          <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={handleUpload}
              isLoading={uploading}
              icon={UploadCloud}
            >
              Upload &amp; Check Readability
            </Button>
          </div>
        )}
      </Card>

      {/* Active Saved Master Resume */}
      {hasResume && (
        <div className="space-y-6 animate-fade-in-up">
          {/* Summary + Readability Score + Quick Actions */}
          <Card className="border-slate-200 dark:border-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="success">Saved Master Resume</Badge>
                  <Badge variant="neutral">
                    {formatFileType(currentResume.mimeType, currentResume.originalName)}
                  </Badge>
                  {currentResume.parsedMeta?.extractedAt && (
                    <span className="text-[11px] text-slate-500">
                      Updated {formatDate(currentResume.parsedMeta.extractedAt)}
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white break-all">
                  {currentResume.originalName}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {currentResume.parsedMeta?.wordCount || 0} words ·{' '}
                  {currentResume.parsedMeta?.charCount || 0} characters ·{' '}
                  {(currentResume.sizeBytes / 1024).toFixed(1)} KB
                </p>
              </div>

              {diagnostics && (
                <div className="px-5 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center shrink-0 min-w-[160px]">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    ATS Readability
                  </div>
                  <div
                    className={`text-3xl font-extrabold leading-none mt-1 ${
                      readabilityScore >= 85
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : readabilityScore >= 65
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    <AnimatedNumber value={readabilityScore} suffix="%" />
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mt-1">
                    {diagnostics.readabilityGrade}
                  </div>
                  <div className="mt-2">
                    <ProgressBar progress={readabilityScore} color={scoreColor(readabilityScore)} />
                  </div>
                </div>
              )}
            </div>

            {/* Next-Step Tools & Manage Resume Actions */}
            <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <Link to="/ats-checker">
                  <Button size="sm" variant="primary" icon={Gauge}>
                    Check ATS Score
                  </Button>
                </Link>
                <Link to="/ats">
                  <Button size="sm" variant="secondary" icon={Sparkles}>
                    Resume Advisor
                  </Button>
                </Link>
                <Link to="/analysis">
                  <Button size="sm" variant="outline" icon={BarChart2}>
                    Skill Gap Analysis
                  </Button>
                </Link>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="ghost"
                  icon={RefreshCw}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Replace
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  icon={Trash2}
                  isLoading={deleting}
                  onClick={handleDeleteResume}
                  className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  Remove
                </Button>
              </div>
            </div>
          </Card>

          {/* Parsed Snapshot Grid: Contact, Sections, Detected Skills */}
          {loadingDiagnostics && !diagnostics ? (
            <Card>
              <p className="text-xs text-slate-500 text-center py-4">Analyzing ATS readability...</p>
            </Card>
          ) : (
            diagnostics && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Contact Info Detected */}
                  <Card className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      Contact Info Detected
                    </h3>
                    <ul className="space-y-2 text-xs">
                      {[
                        { label: 'Name', value: diagnostics.contact?.fullName },
                        { label: 'Email', value: diagnostics.contact?.email },
                        { label: 'Phone', value: diagnostics.contact?.phone },
                        { label: 'LinkedIn', value: diagnostics.contact?.linkedin },
                        { label: 'GitHub', value: diagnostics.contact?.github },
                      ].map((row) => (
                        <li key={row.label} className="flex items-center justify-between gap-2 min-w-0">
                          <span className="text-slate-500 shrink-0">{row.label}</span>
                          {row.value ? (
                            <span
                              title={row.value}
                              className="font-medium text-emerald-700 dark:text-emerald-400 truncate text-right"
                            >
                              {row.value}
                            </span>
                          ) : (
                            <span className="text-amber-600 dark:text-amber-400 text-[11px] font-medium">
                              Not found
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </Card>

                  {/* Sections Recognized */}
                  <Card className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      Sections Found ({diagnostics.sections?.length || 0})
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {(diagnostics.sections || []).map((sec, idx) => (
                        <span
                          key={`${sec.heading}-${idx}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                        >
                          <span className="truncate max-w-[140px]">{sec.heading}</span>
                          <span className="text-[10px] text-slate-500">{sec.lineCount}L</span>
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {diagnostics.stats?.bulletCount || 0} bullet lines parsed across{' '}
                      {diagnostics.stats?.lineCount || 0} total lines.
                    </p>
                  </Card>

                  {/* Skills Spotted + 1-Click Sync */}
                  <Card className="space-y-3 flex flex-col justify-between">
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        Skills Spotted ({detectedSkills.length})
                      </h3>
                      {detectedSkills.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                          {detectedSkills.map((skill) => {
                            const isSaved = existingSkillSet.has(skill.toLowerCase().trim());
                            return (
                              <Badge key={skill} variant={isSaved ? 'success' : 'primary'}>
                                {skill}
                              </Badge>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          No standard tech skills spotted — check that your SKILLS section is readable below.
                        </p>
                      )}
                    </div>

                    {newSkillsToSync.length > 0 ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        isLoading={syncingSkills}
                        onClick={handleSyncSkills}
                        icon={ArrowRight}
                        className="w-full"
                      >
                        Add {newSkillsToSync.length} New Skill{newSkillsToSync.length === 1 ? '' : 's'} to Profile
                      </Button>
                    ) : detectedSkills.length > 0 ? (
                      <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> All spotted skills are synced to your profile
                      </p>
                    ) : null}
                  </Card>
                </div>

                {/* Layout & Table Safety Audit (PDF/DOCX structural inspection) */}
                {diagnostics.layoutAudit && (
                  <Card className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        File Layout &amp; Table Audit ({String(diagnostics.layoutAudit.format || '').toUpperCase()} · {diagnostics.layoutAudit.pageCount || 1} page{diagnostics.layoutAudit.pageCount === 1 ? '' : 's'})
                      </h3>
                      <Badge
                        variant={
                          diagnostics.layoutAudit.layoutRisk === 'low'
                            ? 'success'
                            : diagnostics.layoutAudit.layoutRisk === 'medium'
                            ? 'warning'
                            : 'danger'
                        }
                      >
                        {diagnostics.layoutAudit.layoutRisk === 'low'
                          ? 'Clean Single-Column Layout'
                          : diagnostics.layoutAudit.layoutRisk === 'medium'
                          ? 'Minor Layout Warning'
                          : 'High Parse Risk'}
                      </Badge>
                    </div>
                    {diagnostics.layoutAudit.warnings?.length > 0 ? (
                      <ul className="space-y-1 text-xs text-amber-800 dark:text-amber-300">
                        {diagnostics.layoutAudit.warnings.map((w, idx) => (
                          <li key={idx}>• {w}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-emerald-700 dark:text-emerald-400">
                        No multi-column layouts, tables, text boxes, or hidden header/footer traps detected.
                      </p>
                    )}
                  </Card>
                )}

                {/* Readability Checklist */}
                <Card className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      ATS Readability Checklist ({passedChecks}/{totalChecks} Passed)
                    </h3>
                    <span className="text-[11px] text-slate-500">
                      Confirms automated parsers can read your layout cleanly
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                    {(diagnostics.checks || []).map((c, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border flex items-start gap-2.5 min-w-0 ${
                          c.passed
                            ? 'bg-emerald-50/60 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-500/25'
                            : 'bg-amber-50/70 dark:bg-amber-950/15 border-amber-200 dark:border-amber-500/30'
                        }`}
                      >
                        {c.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">{c.label}</div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-400 break-words mt-0.5">
                            {c.detail}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </>
            )
          )}

          {/* Raw Extracted Text Preview (What an ATS Actually Sees) */}
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Exact Plain Text an ATS Sees
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  If anything looks jumbled or missing below, switch to a simple single-column PDF layout.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExpandPreview((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-indigo-400 cursor-pointer"
                >
                  {expandPreview ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  {expandPreview ? 'Compact' : 'Expand'}
                </button>
                <button
                  type="button"
                  onClick={handleCopyText}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    copiedText
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-400 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700'
                  }`}
                >
                  {copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedText ? 'Copied!' : 'Copy Text'}
                </button>
              </div>
            </div>

            <div
              className={`${
                expandPreview ? 'max-h-[600px]' : 'max-h-64'
              } overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-300 font-mono whitespace-pre-wrap leading-relaxed break-words transition-all`}
            >
              {currentResume.extractedText}
            </div>
          </Card>
        </div>
      )}

      {/* Concise Privacy Footer */}
      <div className="border border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/30 rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400">
        <Shield className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
        <span>
          <strong className="text-slate-900 dark:text-slate-200">Private by design:</strong> Your resume is parsed securely in memory and never stored in a public folder or shared externally.
        </span>
      </div>
    </div>
  );
};
