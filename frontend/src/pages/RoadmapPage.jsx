import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Map,
  CheckCircle2,
  Clock,
  ExternalLink,
  BookOpen,
  Code,
  Award,
  Layers,
  Sparkles,
  ArrowRight,
  Play,
  Check,
  Trash2,
  Link2,
  Compass,
  Video,
  FolderGit2,
  AlertTriangle,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Download,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { roadmapApi, analysisApi } from '../api/client.js';
import { Card, Button, Badge, ProgressBar, Alert, LoadingSpinner } from '../components/UI.jsx';

const EXPERIENCE_LEVEL_OPTIONS = [
  { key: 'fresher', label: 'Fresher', sub: '0–1 yr' },
  { key: 'intermediate', label: 'Intermediate', sub: '1–3 yrs' },
  { key: 'mid', label: 'Mid-Level', sub: '3–5 yrs' },
  { key: 'senior', label: 'Senior', sub: '5+ yrs' },
];

const TRACK_CATEGORIES = [
  'All',
  'AI & GenAI',
  'System Design',
  'Web & Full-Stack',
  'Backend',
  'Cloud, Data & QA',
];

const TECH_TRACK_OPTIONS = [
  // Web & Full-Stack
  { key: 'mern', category: 'Web & Full-Stack', label: 'Full-Stack MERN', role: 'MERN Stack Developer' },
  { key: 'react', category: 'Web & Full-Stack', label: 'React Frontend', role: 'Frontend React Engineer' },
  { key: 'angular', category: 'Web & Full-Stack', label: 'Angular Frontend', role: 'Angular Frontend Engineer' },
  { key: 'vue', category: 'Web & Full-Stack', label: 'Vue.js Frontend', role: 'Vue.js Frontend Engineer' },
  { key: 'mobile', category: 'Web & Full-Stack', label: 'Mobile (RN/Flutter)', role: 'Mobile App Developer' },
  // Backend & APIs
  { key: 'node_backend', category: 'Backend', label: 'Node.js Backend', role: 'Backend Node.js Engineer' },
  { key: 'python_dev', category: 'Backend', label: 'Python Developer', role: 'Python Backend Developer' },
  { key: 'java_spring', category: 'Backend', label: 'Java / Spring Boot', role: 'Java Spring Boot Engineer' },
  { key: 'go_backend', category: 'Backend', label: 'Go Backend', role: 'Go Backend Engineer' },
  { key: 'api_architecture', category: 'Backend', label: 'API & DB Architecture', role: 'API & Database Architect' },
  // AI / GenAI / RAG / LLM / Vector DBs
  { key: 'genai_engineer', category: 'AI & GenAI', label: 'Full GenAI Engineer', role: 'Generative AI Engineer' },
  { key: 'rag_mastery', category: 'AI & GenAI', label: 'RAG & Retrieval', role: 'RAG Systems Engineer' },
  { key: 'llm_finetuning', category: 'AI & GenAI', label: 'LLMs & Fine-Tuning', role: 'LLM Engineer' },
  { key: 'vector_databases', category: 'AI & GenAI', label: 'Vector Databases', role: 'Search & Vector DB Engineer' },
  { key: 'ai_agents', category: 'AI & GenAI', label: 'AI Agents & MCP', role: 'AI Agents Engineer' },
  { key: 'ai_ml', category: 'AI & GenAI', label: 'AI / ML Engineer', role: 'Machine Learning Engineer' },
  // System Design (HLD, LLD, Scaling & DSA)
  { key: 'hld_system_design', category: 'System Design', label: 'HLD & Scaling', role: 'System Design / Backend Architect' },
  { key: 'lld_ood', category: 'System Design', label: 'LLD & Design Patterns', role: 'Software Engineer (LLD / OOD)' },
  { key: 'distributed_systems', category: 'System Design', label: 'Distributed Systems', role: 'Distributed Systems Engineer' },
  { key: 'sre_performance', category: 'System Design', label: 'SRE & Performance', role: 'Site Reliability Engineer (SRE)' },
  { key: 'dsa_mastery', category: 'System Design', label: 'DSA & Interviews', role: 'Software Engineer (DSA Track)' },
  // Cloud, Data & QA
  { key: 'data_engineer', category: 'Cloud, Data & QA', label: 'Data / SQL', role: 'Data Engineer' },
  { key: 'cloud_devops', category: 'Cloud, Data & QA', label: 'Cloud & DevOps', role: 'Cloud DevOps Engineer' },
  { key: 'qa_sdet', category: 'Cloud, Data & QA', label: 'QA / SDET', role: 'QA Automation Engineer (SDET)' },
  { key: 'cybersecurity', category: 'Cloud, Data & QA', label: 'Cybersecurity / AppSec', role: 'Application Security Engineer' },
];

const LEVEL_BADGE_LABELS = {
  fresher: 'Fresher (0–1 yr)',
  intermediate: 'Intermediate (1–3 yrs)',
  mid: 'Mid-Level (3–5 yrs)',
  senior: 'Senior (5+ yrs)',
};

const RESOURCE_META = {
  video: {
    label: 'YouTube Video',
    Icon: Video,
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  },
  project: {
    label: 'Example Project',
    Icon: FolderGit2,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  tutorial: {
    label: 'Tutorial',
    Icon: Play,
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  documentation: {
    label: 'Official Docs',
    Icon: BookOpen,
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
  },
};

const downloadRoadmapMarkdown = (roadmap) => {
  const lines = [
    `# ${roadmap.targetRole} — Learning Roadmap`,
    `- **Experience Level:** ${LEVEL_BADGE_LABELS[roadmap.experienceLevel] || 'Intermediate'}`,
    `- **Duration:** ${roadmap.durationWeeks} weeks (${roadmap.hoursPerWeek || 10} hrs/week)`,
    `- **Progress:** ${roadmap.completedMilestones}/${roadmap.totalMilestones} milestones (${roadmap.progressPercentage}%)`,
    ``,
  ];
  if (roadmap.mentorOpeningLetter) {
    lines.push(`## Principal Engineer's Briefing`);
    lines.push(roadmap.mentorOpeningLetter);
    lines.push(``);
  }
  if ((roadmap.executionPlaybook || []).length > 0) {
    lines.push(`### 5 Golden Rules`);
    roadmap.executionPlaybook.forEach((r, i) => lines.push(`${i + 1}. ${r}`));
    lines.push(``);
  }
  for (const m of roadmap.milestones || []) {
    lines.push(`## ${m.title} [${m.status.toUpperCase()}]`);
    if (m.jdAlignment) lines.push(`> ${m.jdAlignment}`);
    if (m.mentorNote) lines.push(`- **Mentor Note:** ${m.mentorNote}`);
    if (m.learningObjectives?.length) {
      lines.push(`### Objectives`);
      m.learningObjectives.forEach((o) => lines.push(`- ${o}`));
    }
    if (m.practicalExercises?.length) {
      lines.push(`### Hands-On Exercises`);
      m.practicalExercises.forEach((e) => lines.push(`- ${e}`));
    }
    if (m.freeResources?.length) {
      lines.push(`### Study Links`);
      m.freeResources.forEach((r) => lines.push(`- [${r.title}](${r.url}) (${r.type})`));
    }
    if (m.interviewQuestions?.length) {
      lines.push(`### Interview Practice`);
      m.interviewQuestions.forEach((q) => lines.push(`- ${q}`));
    }
    lines.push(``);
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `roadmap-${(roadmap.targetRole || 'learning').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

export const RoadmapPage = () => {
  const { email } = useAuth();
  const location = useLocation();
  const requestedAnalysisId = location.state?.analysisId || null;
  const handledHandoffRef = useRef(null);

  const [roadmaps, setRoadmaps] = useState([]);
  const [selectedRoadmap, setSelectedRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [updatingMilestoneId, setUpdatingMilestoneId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [hasAnalysis, setHasAnalysis] = useState(false);
  const [latestAnalysisRole, setLatestAnalysisRole] = useState('');

  // Custom & Analysis Builder State (always usable — even with zero analyses or after deleting old roadmaps!)
  const [showBuilder, setShowBuilder] = useState(false);
  const [builderMode, setBuilderMode] = useState('custom'); // 'custom' | 'analysis'
  const [selectedTrack, setSelectedTrack] = useState('mern');
  const [trackCategory, setTrackCategory] = useState('All');
  const [customRole, setCustomRole] = useState('');
  const [customTopicsInput, setCustomTopicsInput] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('fresher');
  const [customJd, setCustomJd] = useState('');
  const [targetWeeks, setTargetWeeks] = useState(8);
  const [hoursPerWeek, setHoursPerWeek] = useState(10);

  // View state
  const [milestoneFilter, setMilestoneFilter] = useState('all'); // 'all' | 'pending' | 'in_progress' | 'completed'
  const [expandedExtras, setExpandedExtras] = useState({});
  const [proofDrafts, setProofDrafts] = useState({});
  const [savingProofId, setSavingProofId] = useState(null);
  const [savedProofId, setSavedProofId] = useState(null);

  const checkExistingAnalysis = useCallback(async () => {
    if (!email) return;
    try {
      const aRes = await analysisApi.getAnalyses(email);
      const list = aRes?.data || [];
      setHasAnalysis(list.length > 0);
      setLatestAnalysisRole(list[0]?.targetRole || '');
    } catch {}
  }, [email]);

  const loadRoadmaps = useCallback(async () => {
    if (!email) return;
    setLoading(true);
    try {
      const res = await roadmapApi.getRoadmaps(email);
      if (res?.data?.length > 0) {
        setRoadmaps(res.data);
        setSelectedRoadmap(res.data[0]);
      } else {
        setRoadmaps([]);
        setSelectedRoadmap(null);
        setShowBuilder(true); // Always show builder when no roadmap exists (e.g., after delete!)
      }
    } catch (err) {
      console.warn('Roadmap fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  }, [email]);

  useEffect(() => {
    loadRoadmaps();
    checkExistingAnalysis();
  }, [loadRoadmaps, checkExistingAnalysis]);

  const handleGenerateRoadmap = useCallback(
    async ({ modeOverride = null, analysisIdOverride = null } = {}) => {
      setGenerating(true);
      setErrorMsg('');
      setSuccessMsg('');
      const mode = analysisIdOverride ? 'analysis' : modeOverride || builderMode;

      try {
        const payload = {
          mode,
          targetWeeks: Number(targetWeeks) || undefined,
          hoursPerWeek: Number(hoursPerWeek) || 10,
        };

        if (mode === 'analysis') {
          const targetAnalysisId = analysisIdOverride || requestedAnalysisId;
          if (targetAnalysisId) payload.analysisId = targetAnalysisId;
        } else {
          payload.techTrack = selectedTrack;
          payload.targetRole = customRole.trim() || TECH_TRACK_OPTIONS.find((t) => t.key === selectedTrack)?.role || '';
          payload.experienceLevel = experienceLevel;
          if (customJd.trim().length >= 25) payload.jobDescription = customJd.trim();
          const parsedTopics = customTopicsInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 15);
          if (parsedTopics.length > 0) payload.customSkills = parsedTopics;
        }

        const res = await roadmapApi.generateRoadmap(email, payload);
        if (res?.data) {
          await loadRoadmaps();
          setMilestoneFilter('all');
          setShowBuilder(false);
          setSuccessMsg(`Created your ${LEVEL_BADGE_LABELS[res.data.experienceLevel] || ''} roadmap for "${res.data.targetRole}".`);
        }
      } catch (err) {
        setErrorMsg(err.message || 'Failed to generate roadmap.');
      } finally {
        setGenerating(false);
      }
    },
    [
      builderMode,
      targetWeeks,
      hoursPerWeek,
      requestedAnalysisId,
      selectedTrack,
      customRole,
      customTopicsInput,
      experienceLevel,
      customJd,
      email,
      loadRoadmaps,
    ]
  );

  // 1-click handoff from Skill Gap Analysis
  useEffect(() => {
    if (!email || loading || !requestedAnalysisId) return;
    if (handledHandoffRef.current === requestedAnalysisId) return;
    handledHandoffRef.current = requestedAnalysisId;

    const existing = roadmaps.find((r) => String(r.analysisId) === String(requestedAnalysisId));
    if (existing) {
      setSelectedRoadmap(existing);
      setShowBuilder(false);
    } else {
      handleGenerateRoadmap({ modeOverride: 'analysis', analysisIdOverride: requestedAnalysisId });
    }
  }, [email, loading, requestedAnalysisId, roadmaps, handleGenerateRoadmap]);

  const handleDeleteRoadmap = async () => {
    if (!selectedRoadmap) return;
    if (!window.confirm(`Delete roadmap for "${selectedRoadmap.targetRole}"?`)) return;
    setErrorMsg('');
    try {
      await roadmapApi.deleteRoadmap(email, selectedRoadmap._id);
      const remaining = roadmaps.filter((r) => r._id !== selectedRoadmap._id);
      setRoadmaps(remaining);
      setSelectedRoadmap(remaining[0] || null);
      if (remaining.length === 0) {
        setShowBuilder(true); // Immediately show custom role builder after deleting last roadmap!
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete roadmap.');
    }
  };

  const handleSaveProjectProof = async (projectId) => {
    if (!selectedRoadmap || !projectId) return;
    const draft = proofDrafts[projectId] || {};
    setSavingProofId(projectId);
    setErrorMsg('');
    try {
      const res = await roadmapApi.submitProjectProof(email, selectedRoadmap._id, projectId, {
        proofLink: (draft.proofLink ?? '').trim(),
        proofNotes: (draft.proofNotes ?? '').trim(),
      });
      if (res?.data) {
        setSelectedRoadmap(res.data);
        setRoadmaps((prev) => prev.map((r) => (r._id === res.data._id ? res.data : r)));
        setSavedProofId(projectId);
        setTimeout(() => setSavedProofId((cur) => (cur === projectId ? null : cur)), 2200);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save Proof-of-Work link.');
    } finally {
      setSavingProofId(null);
    }
  };

  const handleToggleMilestone = async (milestoneId, currentStatus, forcedStatus = null) => {
    if (!selectedRoadmap) return;
    setUpdatingMilestoneId(milestoneId);
    setErrorMsg('');
    const newStatus = forcedStatus ?? (currentStatus === 'completed' ? 'pending' : 'completed');
    try {
      const res = await roadmapApi.updateMilestone(email, selectedRoadmap._id, milestoneId, {
        status: newStatus,
      });
      if (res?.data) {
        setSelectedRoadmap(res.data);
        setRoadmaps((prev) => prev.map((r) => (r._id === res.data._id ? res.data : r)));
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update milestone progress.');
    } finally {
      setUpdatingMilestoneId(null);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading personalized learning roadmap..." size="lg" />;
  }

  const visibleMilestones = (selectedRoadmap?.milestones || []).filter((m) =>
    milestoneFilter === 'all' ? true : m.status === milestoneFilter
  );

  const isLegacyRoadmap = selectedRoadmap && !selectedRoadmap.mentorOpeningLetter;

  return (
    <div className="max-w-6xl mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Map className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span className="liquid-gradient-text">Learning Roadmap</span> &amp; Portfolio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Level-calibrated study plans for any tech stack (Fresher → Senior) — or built straight from your Skill Gap Analysis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {roadmaps.length > 1 && (
            <select
              value={selectedRoadmap?._id || ''}
              onChange={(e) => {
                const found = roadmaps.find((r) => r._id === e.target.value);
                if (found) setSelectedRoadmap(found);
              }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500"
            >
              {roadmaps.map((r, idx) => (
                <option key={r._id} value={r._id}>
                  #{roadmaps.length - idx}: {r.targetRole} ({LEVEL_BADGE_LABELS[r.experienceLevel] || `${r.durationWeeks}w`})
                </option>
              ))}
            </select>
          )}

          <Button
            size="sm"
            variant={showBuilder ? 'secondary' : 'primary'}
            onClick={() => setShowBuilder((v) => !v)}
            icon={Plus}
          >
            {showBuilder ? 'Close Builder' : 'New Roadmap'}
          </Button>

          {selectedRoadmap && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleDeleteRoadmap}
              icon={Trash2}
              title="Delete selected roadmap"
            >
              Delete
            </Button>
          )}
        </div>
      </div>

      {errorMsg && <Alert type="danger" message={errorMsg} />}
      {successMsg && <Alert type="success" message={successMsg} />}

      {/* Always-Available Roadmap Builder (Custom Role/Stack/Level OR From Analysis) */}
      {(showBuilder || !selectedRoadmap) && (
        <Card className="border-indigo-300 dark:border-indigo-500/35 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Build a Personalized Roadmap
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Choose any tech stack and experience level — every objective, video, mini-project, and interview question adapts automatically.
              </p>
            </div>

            <div className="inline-flex bg-slate-100 dark:bg-slate-950 p-1 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold shrink-0">
              <button
                type="button"
                onClick={() => setBuilderMode('custom')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  builderMode === 'custom'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Learn Any Role / Stack
              </button>
              <button
                type="button"
                onClick={() => setBuilderMode('analysis')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  builderMode === 'analysis'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                From Skill Gap Analysis
              </button>
            </div>
          </div>

          {builderMode === 'custom' ? (
            <div className="space-y-4">
              {/* Experience Level */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  1. Your Experience Level
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {EXPERIENCE_LEVEL_OPTIONS.map((lvl) => {
                    const active = experienceLevel === lvl.key;
                    return (
                      <button
                        key={lvl.key}
                        type="button"
                        onClick={() => setExperienceLevel(lvl.key)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                            : 'bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                        }`}
                      >
                        <div className="text-xs font-bold">{lvl.label}</div>
                        <div className={`text-[10px] ${active ? 'text-indigo-100' : 'text-slate-500'}`}>
                          {lvl.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tech Stack Tracks (25 curated tracks with category filter pills) */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    2. Choose Career Track ({TECH_TRACK_OPTIONS.length} Tracks)
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {TRACK_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setTrackCategory(cat)}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                          trackCategory === cat
                            ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TECH_TRACK_OPTIONS.filter((t) => trackCategory === 'All' || t.category === trackCategory).map((t) => {
                    const active = selectedTrack === t.key;
                    return (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => {
                          setSelectedTrack(t.key);
                          setCustomRole(t.role);
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Custom Topics (Learn literally ANY combination of topics!) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Optional: Specific Topics You Want to Master (comma-separated)
                </label>
                <input
                  type="text"
                  value={customTopicsInput}
                  onChange={(e) => setCustomTopicsInput(e.target.value)}
                  placeholder="e.g. RAG, Vector Databases, Horizontal & Vertical Scaling, LLD, HLD, LoRA Fine-Tuning"
                  className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Leave empty to follow the complete track above — or type any exact topics to build a custom week-by-week plan.
                </p>
              </div>

              {/* Role Title + Pace + Optional JD */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-6">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    3. Target Job Role (editable)
                  </label>
                  <input
                    type="text"
                    value={customRole}
                    onChange={(e) => setCustomRole(e.target.value)}
                    placeholder="e.g. Angular Frontend Engineer, Python AI Developer..."
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Weeks (1–16)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={16}
                    value={targetWeeks}
                    onChange={(e) => setTargetWeeks(e.target.value)}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Study Hours / Week
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={40}
                    value={hoursPerWeek}
                    onChange={(e) => setHoursPerWeek(e.target.value)}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Optional: Paste a Target Job Description to Lock Milestones to Exact JD Requirements
                </label>
                <textarea
                  rows={3}
                  value={customJd}
                  onChange={(e) => setCustomJd(e.target.value)}
                  placeholder="Leave blank for the full verified track roadmap, or paste a JD to customize exact skills and responsibility links..."
                  className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end">
                <Button
                  size="md"
                  isLoading={generating}
                  onClick={() => handleGenerateRoadmap({ modeOverride: 'custom' })}
                  icon={Sparkles}
                >
                  Generate {EXPERIENCE_LEVEL_OPTIONS.find((l) => l.key === experienceLevel)?.label} Roadmap
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {hasAnalysis ? (
                <>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    Builds a roadmap strictly from your latest Skill Gap Analysis
                    {latestAnalysisRole ? (
                      <>
                        {' '}
                        (<strong>{latestAnalysisRole}</strong>)
                      </>
                    ) : null}{' '}
                    so every missing or partial skill from your resume is sequenced in prerequisite order.
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <span>Weeks:</span>
                      <input
                        type="number"
                        min={1}
                        max={16}
                        value={targetWeeks}
                        onChange={(e) => setTargetWeeks(e.target.value)}
                        className="w-14 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-2 py-1 text-center text-slate-900 dark:text-white"
                      />
                      <span>Hrs/wk:</span>
                      <input
                        type="number"
                        min={2}
                        max={40}
                        value={hoursPerWeek}
                        onChange={(e) => setHoursPerWeek(e.target.value)}
                        className="w-14 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-2 py-1 text-center text-slate-900 dark:text-white"
                      />
                    </div>
                    <Button
                      size="md"
                      isLoading={generating}
                      onClick={() => handleGenerateRoadmap({ modeOverride: 'analysis' })}
                      icon={Sparkles}
                    >
                      Build Roadmap From Latest Analysis
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-500/30 text-xs">
                  <span className="text-amber-900 dark:text-amber-200">
                    No Skill Gap Analysis found yet. You can run one first, or switch to <strong>Learn Any Role / Stack</strong> above!
                  </span>
                  <Link to="/analysis" className="shrink-0">
                    <Button size="sm" variant="secondary" icon={ArrowRight}>
                      Run Skill Gap Analysis
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      {selectedRoadmap && (
        <div className="space-y-6">
          {/* Legacy roadmap upgrade banner */}
          {isLegacyRoadmap && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
              <span>
                This saved roadmap uses an older format without the Mentor Briefing, YouTube videos, or experience-level calibration.
              </span>
              <Button size="sm" variant="secondary" onClick={() => setShowBuilder(true)}>
                Create Upgraded Roadmap
              </Button>
            </div>
          )}

          {/* Roadmap Summary Banner */}
          <Card className="border-indigo-500/30 bg-gradient-to-br from-indigo-50/40 via-white to-purple-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant="purple">
                    {LEVEL_BADGE_LABELS[selectedRoadmap.experienceLevel] || 'Intermediate'}
                  </Badge>
                  <Badge variant={selectedRoadmap.generationMode === 'custom' ? 'primary' : 'neutral'}>
                    {selectedRoadmap.generationMode === 'custom' ? 'Custom Track' : 'Gap-Based Plan'}
                  </Badge>
                  {selectedRoadmap.targetCompany && (
                    <Badge variant="neutral">{selectedRoadmap.targetCompany}</Badge>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight break-words">
                  {selectedRoadmap.targetRole}
                </h2>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  {selectedRoadmap.durationWeeks} Weeks · {selectedRoadmap.hoursPerWeek || 10} hrs/wk · {selectedRoadmap.totalMilestones} Milestones
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Download}
                  onClick={() => downloadRoadmapMarkdown(selectedRoadmap)}
                >
                  Export (.md)
                </Button>
                <div className="min-w-[170px] text-left sm:text-right">
                  <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                    {selectedRoadmap.progressPercentage}%
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 mb-1.5">
                    {selectedRoadmap.completedMilestones}/{selectedRoadmap.totalMilestones} Completed
                  </div>
                  <ProgressBar progress={selectedRoadmap.progressPercentage} color="emerald" />
                </div>
              </div>
            </div>

            <div className="pt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>{selectedRoadmap.metadata?.transparencyNotice}</span>
            </div>
          </Card>

          {/* Principal Engineer Mentor Briefing */}
          {(selectedRoadmap.mentorOpeningLetter || (selectedRoadmap.executionPlaybook || []).length > 0) && (
            <Card className="border-amber-300/70 dark:border-amber-500/30 bg-gradient-to-br from-amber-50/50 via-white to-white dark:from-amber-950/15 dark:via-slate-900 dark:to-slate-900 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Principal Engineer&apos;s Briefing (How to Actually Get Hired)
                  </h3>
                  {selectedRoadmap.mentorOpeningLetter && (
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed mt-1">
                      {selectedRoadmap.mentorOpeningLetter}
                    </p>
                  )}
                </div>
              </div>

              {(selectedRoadmap.executionPlaybook || []).length > 0 && (
                <div className="pt-3 border-t border-amber-200/60 dark:border-amber-500/20">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-2">
                    5 Golden Rules for Executing This Roadmap
                  </div>
                  <ol className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-300">
                    {selectedRoadmap.executionPlaybook.map((rule, rIdx) => (
                      <li
                        key={rIdx}
                        className="flex items-start gap-2 p-2.5 rounded-lg bg-white/80 dark:bg-slate-950/60 border border-amber-200/50 dark:border-slate-800"
                      >
                        <span className="w-5 h-5 rounded-full bg-amber-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {rIdx + 1}
                        </span>
                        <span className="leading-snug">{rule}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </Card>
          )}

          {/* Weekly Milestones List with Filter Chips */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /> Weekly Milestones ({selectedRoadmap.milestones.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'pending', label: 'Pending' },
                  { key: 'in_progress', label: 'In Progress' },
                  { key: 'completed', label: 'Completed' },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setMilestoneFilter(f.key)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                      milestoneFilter === f.key
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {visibleMilestones.length === 0 ? (
              <Card>
                <p className="text-xs text-slate-500 text-center py-4">No milestones match this filter.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {visibleMilestones.map((milestone) => {
                  const isCompleted = milestone.status === 'completed';
                  const isUpdating = updatingMilestoneId === milestone._id;

                  return (
                    <Card
                      key={milestone._id}
                      hover
                      className={`transition-all ${
                        isCompleted ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                              Week {milestone.weekNumber}
                            </span>
                            <Badge variant={milestone.priority === 'HIGH' ? 'danger' : 'warning'}>
                              {milestone.priority} Priority
                            </Badge>
                            {milestone.focusSkills.map((skill, sIdx) => (
                              <Badge key={sIdx} variant="neutral">{skill}</Badge>
                            ))}
                          </div>
                          <h4 className="text-base font-bold text-slate-900 dark:text-white">{milestone.title}</h4>
                          {milestone.jdAlignment && (
                            <p className="text-[11px] font-medium text-indigo-700 dark:text-indigo-400 mt-1">
                              {milestone.jdAlignment}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {!isCompleted && (
                            <Button
                              size="sm"
                              variant={milestone.status === 'in_progress' ? 'primary' : 'outline'}
                              isLoading={isUpdating}
                              onClick={() =>
                                handleToggleMilestone(
                                  milestone._id,
                                  milestone.status,
                                  milestone.status === 'in_progress' ? 'pending' : 'in_progress'
                                )
                              }
                            >
                              {milestone.status === 'in_progress' ? 'In Progress' : 'Start'}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant={isCompleted ? 'secondary' : 'success'}
                            isLoading={isUpdating}
                            onClick={() => handleToggleMilestone(milestone._id, milestone.status)}
                            icon={isCompleted ? Check : CheckCircle2}
                          >
                            {isCompleted ? 'Completed' : 'Mark Complete'}
                          </Button>
                        </div>
                      </div>

                      {milestone.mentorNote && (
                        <div className="mb-4 p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/15 border border-amber-200/80 dark:border-amber-500/25 flex items-start gap-2.5 text-xs">
                          <Compass className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                            <strong className="text-amber-900 dark:text-amber-300">Mentor Note:</strong> {milestone.mentorNote}
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                        <div className="space-y-4">
                          <div>
                            <h5 className="font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
                              <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Learning Objectives
                            </h5>
                            <ul className="space-y-1.5 text-slate-600 dark:text-slate-400">
                              {milestone.learningObjectives.map((obj, oIdx) => (
                                <li key={oIdx} className="flex items-start gap-2">
                                  <span className="text-indigo-600 dark:text-indigo-400 font-bold">•</span>
                                  <span>{obj}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h5 className="font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
                              <Code className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Practical Exercises
                            </h5>
                            <ul className="space-y-1.5 text-slate-600 dark:text-slate-400">
                              {milestone.practicalExercises.map((ex, eIdx) => (
                                <li key={eIdx} className="flex items-start gap-2 bg-slate-50 dark:bg-slate-950 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                                  <Play className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                  <span>{ex}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {milestone.exampleProject?.title && (
                            <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/15 border border-emerald-200 dark:border-emerald-500/25 space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                                  <FolderGit2 className="w-3.5 h-3.5" /> {milestone.exampleProject.title}
                                </span>
                                {milestone.exampleProject.referenceUrl && (
                                  <a
                                    href={milestone.exampleProject.referenceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0"
                                  >
                                    Examples <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                                {milestone.exampleProject.description}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="space-y-4">
                          <div>
                            <h5 className="font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
                              <ExternalLink className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Study Material, YouTube &amp; Examples
                            </h5>
                            <div className="space-y-2">
                              {milestone.freeResources.map((res, rIdx) => {
                                const meta = RESOURCE_META[res.type] || RESOURCE_META.documentation;
                                const ResIcon = meta.Icon;
                                return (
                                  <a
                                    key={rIdx}
                                    href={res.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/50 transition-colors group"
                                  >
                                    <div className="flex items-start gap-2.5 min-w-0">
                                      <ResIcon className="w-4 h-4 text-slate-500 group-hover:text-indigo-500 shrink-0 mt-0.5" />
                                      <div className="min-w-0">
                                        <div className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors break-words">
                                          {res.title}
                                        </div>
                                        <span className={`inline-block mt-1 px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase tracking-wider ${meta.badgeClass}`}>
                                          {meta.label}
                                        </span>
                                      </div>
                                    </div>
                                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-500 shrink-0" />
                                  </a>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <h5 className="font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
                              <Award className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" /> Completion Criteria
                            </h5>
                            <ul className="space-y-1.5 text-slate-600 dark:text-slate-400">
                              {milestone.completionCriteria.map((crit, cIdx) => (
                                <li key={cIdx} className="flex items-start gap-2">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                                  <span>{crit}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      {((milestone.productionTraps || []).length > 0 || (milestone.interviewQuestions || []).length > 0) && (
                        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedExtras((prev) => ({
                                ...prev,
                                [milestone._id]: !prev[milestone._id],
                              }))
                            }
                            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {expandedExtras[milestone._id] ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            {expandedExtras[milestone._id]
                              ? 'Hide Production Traps & Interview Questions'
                              : 'Show Production Traps & Interview Questions'}
                          </button>

                          {expandedExtras[milestone._id] && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 text-xs">
                              {(milestone.productionTraps || []).length > 0 && (
                                <div className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/15 border border-rose-200 dark:border-rose-500/25 space-y-1.5">
                                  <div className="font-bold text-rose-800 dark:text-rose-300 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                                    <AlertTriangle className="w-3.5 h-3.5" /> Mistakes to Avoid in Production
                                  </div>
                                  <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                                    {milestone.productionTraps.map((trap, tIdx) => <li key={tIdx}>• {trap}</li>)}
                                  </ul>
                                </div>
                              )}
                              {(milestone.interviewQuestions || []).length > 0 && (
                                <div className="p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/15 border border-indigo-200 dark:border-indigo-500/25 space-y-1.5">
                                  <div className="font-bold text-indigo-800 dark:text-indigo-300 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                                    <MessageSquare className="w-3.5 h-3.5" /> Practice Out Loud (Interview Qs)
                                  </div>
                                  <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                                    {milestone.interviewQuestions.map((q, qIdx) => <li key={qIdx}>• {q}</li>)}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Portfolio Project Blueprints */}
          <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /> Capstone Portfolio Project Blueprints
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Build and link your finished GitHub repo as undeniable proof of work.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {selectedRoadmap.portfolioProjects.map((proj, pIdx) => {
                const currentLink = proj.proofLink || '';
                const isJustSaved = savedProofId === proj._id;
                return (
                  <Card key={pIdx} className="flex flex-col justify-between border-slate-200 dark:border-slate-800">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Badge variant="purple">{proj.difficulty}</Badge>
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                          Est. {proj.estimatedHours} hrs
                        </span>
                      </div>

                      <div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">{proj.title}</h4>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{proj.description}</p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {proj.targetSkills.map((ts, tIdx) => (
                          <Badge key={tIdx} variant="success">{ts}</Badge>
                        ))}
                      </div>

                      <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                        <div className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                          Architecture Overview
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 font-mono leading-relaxed">
                          {proj.architectureOverview}
                        </p>
                      </div>

                      {(proj.resources || []).length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {proj.resources.map((res, rIdx) => {
                            const meta = RESOURCE_META[res.type] || RESOURCE_META.project;
                            const ResIcon = meta.Icon;
                            return (
                              <a
                                key={rIdx}
                                href={res.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold hover:opacity-85 ${meta.badgeClass}`}
                              >
                                <ResIcon className="w-3.5 h-3.5" />
                                {meta.label}
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            );
                          })}
                        </div>
                      )}

                      {proj._id && (
                        <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                              <Link2 className="w-3.5 h-3.5" /> Proof-of-Work Submission
                            </span>
                            {currentLink && (
                              <a
                                href={currentLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                              >
                                Open Repo <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                          <input
                            type="url"
                            placeholder="https://github.com/you/project"
                            value={proofDrafts[proj._id]?.proofLink ?? currentLink}
                            onChange={(e) =>
                              setProofDrafts((prev) => ({
                                ...prev,
                                [proj._id]: {
                                  proofLink: e.target.value,
                                  proofNotes: prev[proj._id]?.proofNotes ?? proj.proofNotes ?? '',
                                },
                              }))
                            }
                            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                          />
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Notes / highlights..."
                              value={proofDrafts[proj._id]?.proofNotes ?? proj.proofNotes ?? ''}
                              onChange={(e) =>
                                setProofDrafts((prev) => ({
                                  ...prev,
                                  [proj._id]: {
                                    proofLink: prev[proj._id]?.proofLink ?? currentLink,
                                    proofNotes: e.target.value,
                                  },
                                }))
                              }
                              className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                            />
                            <Button
                              size="sm"
                              variant={isJustSaved ? 'success' : 'outline'}
                              isLoading={savingProofId === proj._id}
                              onClick={() => handleSaveProjectProof(proj._id)}
                              icon={isJustSaved ? Check : undefined}
                            >
                              {isJustSaved ? 'Saved!' : 'Save Proof'}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
