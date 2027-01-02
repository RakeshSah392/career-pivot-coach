import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  BarChart2,
  Map,
  MessageSquare,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { analysisApi, roadmapApi, interviewApi } from '../api/client.js';
import { getCachedSwr, setCachedSwr } from '../utils/swrCache.js';
import { Card, Badge, Button, ProgressBar, DashboardSkeleton, AnimatedNumber } from '../components/UI.jsx';

export const DashboardPage = () => {
  const { candidate, email, refreshProfile } = useAuth();
  const swrKey = email ? `dashboard:${email.toLowerCase()}` : null;
  const initialCached = swrKey ? getCachedSwr(swrKey) : null;

  const [loading, setLoading] = useState(!candidate && !initialCached);
  const [latestAnalysis, setLatestAnalysis] = useState(initialCached?.latestAnalysis || null);
  const [latestRoadmap, setLatestRoadmap] = useState(initialCached?.latestRoadmap || null);
  const [latestInterview, setLatestInterview] = useState(initialCached?.latestInterview || null);
  const hasLoadedRef = useRef(Boolean(initialCached));

  useEffect(() => {
    let cancelled = false;

    const loadDashboardData = async () => {
      if (!email) return;
      const cached = swrKey ? getCachedSwr(swrKey) : null;
      if (cached && !hasLoadedRef.current) {
        setLatestAnalysis(cached.latestAnalysis || null);
        setLatestRoadmap(cached.latestRoadmap || null);
        setLatestInterview(cached.latestInterview || null);
        setLoading(false);
        hasLoadedRef.current = true;
      }
      // Only show full-page spinner on the very first empty load; subsequent
      // visits/refreshes sync silently in the background to prevent flicker.
      if (!hasLoadedRef.current && !candidate && !cached) {
        setLoading(true);
      }

      try {
        // Run independent dashboard requests in parallel so UI updates swiftly
        const [, aRes, rRes, iRes] = await Promise.all([
          refreshProfile().catch((e) => console.warn('Profile refresh warning:', e.message)),
          analysisApi.getAnalyses(email).catch((e) => {
            console.warn('Analysis load warning:', e.message);
            return null;
          }),
          roadmapApi.getRoadmaps(email).catch((e) => {
            console.warn('Roadmap load warning:', e.message);
            return null;
          }),
          interviewApi.getSessions(email).catch((e) => {
            console.warn('Interview load warning:', e.message);
            return null;
          }),
        ]);

        if (cancelled) return;
        const nextAnalysis = aRes?.data?.length > 0 ? aRes.data[0] : null;
        const nextRoadmap = rRes?.data?.length > 0 ? rRes.data[0] : null;
        const nextInterview = iRes?.data?.length > 0 ? iRes.data[0] : null;

        if (nextAnalysis) setLatestAnalysis(nextAnalysis);
        if (nextRoadmap) setLatestRoadmap(nextRoadmap);
        if (nextInterview) setLatestInterview(nextInterview);
        if (swrKey && (nextAnalysis || nextRoadmap || nextInterview)) {
          setCachedSwr(swrKey, {
            latestAnalysis: nextAnalysis || cached?.latestAnalysis || null,
            latestRoadmap: nextRoadmap || cached?.latestRoadmap || null,
            latestInterview: nextInterview || cached?.latestInterview || null,
          });
        }
        hasLoadedRef.current = true;
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadDashboardData();
    return () => {
      cancelled = true;
    };
  }, [email, refreshProfile]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasResume = !!candidate?.resume?.extractedText;

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto py-4">
      {/* Welcome Banner (Liquid Gradient Deep-Black Bento) */}
      <div
        className="relative rounded-3xl bg-[#080808] text-white liquid-border p-5 sm:p-7 md:p-8 overflow-hidden shadow-2xl animate-fade-in-up"
        style={{
          backgroundImage:
            'radial-gradient(at 10% 20%, rgba(0,229,229,0.22) 0px, transparent 48%), radial-gradient(at 88% 18%, rgba(163,60,242,0.25) 0px, transparent 50%), radial-gradient(at 72% 90%, rgba(240,0,200,0.18) 0px, transparent 52%)',
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 mb-2.5 flex-wrap">
              <span className="kicker-label text-[#00E5E5] font-semibold">
                — Candidate Workspace
              </span>
              <Badge variant="purple">{candidate?.currentTitle || 'Engineer'}</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight break-words">
              Welcome back, {candidate?.fullName}!
            </h1>
            <p className="text-xs sm:text-sm text-[#b4b7c7] mt-1.5 max-w-xl leading-relaxed">
              Target Pivot:{' '}
              <span className="text-[#00E5E5] font-semibold">{candidate?.targetRole || 'Not set yet'}</span>{' '}
              • Experience:{' '}
              <span className="text-white font-mono font-semibold">{candidate?.yearsOfExperience || 0} yrs</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!hasResume && (
              <Link to="/resume">
                <Button variant="primary" icon={FileText}>
                  Upload Resume
                </Button>
              </Link>
            )}
            {hasResume && !latestAnalysis && (
              <Link to="/analysis">
                <Button variant="primary" icon={BarChart2}>
                  Run Skill Gap Analysis
                </Button>
              </Link>
            )}
            {latestAnalysis && !latestRoadmap && (
              <Link to="/roadmap">
                <Button variant="primary" icon={Map}>
                  Generate Roadmap
                </Button>
              </Link>
            )}
            {latestRoadmap && (
              <Link to="/interviews">
                <Button variant="primary" icon={MessageSquare}>
                  Start Mock Interview
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Pipeline Status Stepper */}
      <Card>
        <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-4">
          Pivot Readiness Pipeline
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {/* Step 1: Profile */}
          <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 flex items-start gap-3 min-w-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-200">1. Profile Active</div>
              <div
                title={candidate?.email}
                className="text-[11px] text-slate-600 dark:text-slate-400 truncate"
              >
                {candidate?.email}
              </div>
            </div>
          </div>

          {/* Step 2: Resume */}
          <Link
            to="/resume"
            className={`p-3.5 rounded-xl border transition-all flex items-start gap-3 min-w-0 ${
              hasResume
                ? 'border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            {hasResume ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Clock className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-200">2. Resume Parsed</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                {hasResume ? `${candidate.resume.parsedMeta?.wordCount || 0} words` : 'Pending Upload'}
              </div>
            </div>
          </Link>

          {/* Step 3: Analysis */}
          <Link
            to="/analysis"
            className={`p-3.5 rounded-xl border transition-all flex items-start gap-3 min-w-0 ${
              latestAnalysis
                ? 'border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            {latestAnalysis ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Clock className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-200">3. Skill Gap</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                {latestAnalysis ? `${latestAnalysis.summary.matchScore}% Match` : 'Not run yet'}
              </div>
            </div>
          </Link>

          {/* Step 4: Roadmap */}
          <Link
            to="/roadmap"
            className={`p-3.5 rounded-xl border transition-all flex items-start gap-3 min-w-0 ${
              latestRoadmap
                ? 'border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            {latestRoadmap ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Clock className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-200">4. Roadmap</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                {latestRoadmap ? `${latestRoadmap.progressPercentage}% Complete` : 'Pending Generation'}
              </div>
            </div>
          </Link>

          {/* Step 5: Mock Interview */}
          <Link
            to="/interviews"
            className={`p-3.5 rounded-xl border transition-all flex items-start gap-3 min-w-0 ${
              latestInterview?.status === 'completed'
                ? 'border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            {latestInterview?.status === 'completed' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Clock className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-200">5. Mock Interview</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                {latestInterview?.status === 'completed'
                  ? `${latestInterview.overallScore}/100 Score`
                  : 'Ready to Practice'}
              </div>
            </div>
          </Link>
        </div>
      </Card>

      {/* Grid of Active Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Module 1: Resume & Profile Status */}
        <Card hover className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <FileText className="w-5 h-5" />
              </div>
              <Badge variant={hasResume ? 'success' : 'warning'}>
                {hasResume ? 'Resume Verified' : 'Resume Required'}
              </Badge>
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">Resume Intelligence</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
              {hasResume
                ? `Active file: ${candidate.resume.originalName} (${(candidate.resume.sizeBytes / 1024).toFixed(1)} KB). Text extracted and verified.`
                : 'Upload your PDF or TXT resume to extract genuine skills, experience, and projects.'}
            </p>

            {hasResume && (
              <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300 space-y-1 mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-500">Word Count:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-200">{candidate.resume.parsedMeta?.wordCount} words</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Parsed At:</span>
                  <span>{new Date(candidate.resume.parsedMeta?.extractedAt || candidate.resume.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            )}
          </div>

          <Link to="/resume">
            <Button variant="secondary" size="sm" className="w-full" icon={ArrowRight}>
              {hasResume ? 'Manage Resume' : 'Upload Resume Now'}
            </Button>
          </Link>
        </Card>

        {/* Module 2: Skill Gap Analysis */}
        <Card hover className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <BarChart2 className="w-5 h-5" />
              </div>
              {latestAnalysis ? (
                <Badge variant={latestAnalysis.summary.matchScore >= 80 ? 'success' : 'warning'}>
                  {latestAnalysis.summary.readinessLevel.replace(/_/g, ' ')}
                </Badge>
              ) : (
                <Badge variant="neutral">Not Run</Badge>
              )}
            </div>

            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">Skill Gap Intelligence</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
              {latestAnalysis
                ? `Analyzed against "${latestAnalysis.targetRole}". Match score: ${latestAnalysis.summary.matchScore}%.`
                : 'Compare your resume evidence against a target job description to classify skill readiness.'}
            </p>

            {latestAnalysis && (
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-600 dark:text-slate-400">Match Score</span>
                  <span className="text-indigo-600 dark:text-indigo-400">
                    <AnimatedNumber value={latestAnalysis.summary.matchScore} suffix="%" />
                  </span>
                </div>
                <ProgressBar
                  progress={latestAnalysis.summary.matchScore}
                  color={latestAnalysis.summary.matchScore >= 75 ? 'emerald' : 'indigo'}
                />
                <div className="text-[11px] text-slate-500 pt-1">
                  Demonstrated: {latestAnalysis.summary.demonstratedCount} • Missing: {latestAnalysis.summary.missingEvidenceCount}
                </div>
              </div>
            )}
          </div>

          <Link to="/analysis">
            <Button variant="secondary" size="sm" className="w-full" icon={ArrowRight}>
              {latestAnalysis ? 'View Full Analysis' : 'Run First Analysis'}
            </Button>
          </Link>
        </Card>

        {/* Module 3: Learning Roadmap & Projects */}
        <Card hover className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Map className="w-5 h-5" />
              </div>
              {latestRoadmap ? (
                <Badge variant={latestRoadmap.status === 'completed' ? 'success' : 'primary'}>
                  {latestRoadmap.status.toUpperCase()}
                </Badge>
              ) : (
                <Badge variant="neutral">Not Generated</Badge>
              )}
            </div>

            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">Learning Roadmap & Projects</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
              {latestRoadmap
                ? `${latestRoadmap.durationWeeks}-week roadmap covering ${latestRoadmap.totalMilestones} milestones with tailored portfolio projects.`
                : 'Generate a personalized weekly study roadmap with free resources targeting your gaps.'}
            </p>

            {latestRoadmap && (
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-600 dark:text-slate-400">Progress</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    <AnimatedNumber value={latestRoadmap.progressPercentage} suffix="%" />
                  </span>
                </div>
                <ProgressBar progress={latestRoadmap.progressPercentage} color="emerald" />
                <div className="text-[11px] text-slate-500 pt-1">
                  Completed {latestRoadmap.completedMilestones} of {latestRoadmap.totalMilestones} weekly milestones
                </div>
              </div>
            )}
          </div>

          <Link to="/roadmap">
            <Button variant="secondary" size="sm" className="w-full" icon={ArrowRight}>
              {latestRoadmap ? 'Track Milestones' : 'Generate Roadmap'}
            </Button>
          </Link>
        </Card>
      </div>

      {/* Module 4: Mock Interview Highlights */}
      <Card>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MessageSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">Mock Interview Readiness Simulator</h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Practice scenario-based technical questions and STAR behavioral interviews targeted to your skill gaps.
            </p>
          </div>
          <Link to="/interviews">
            <Button variant="primary" size="sm" icon={ArrowRight}>
              Launch Interview Studio
            </Button>
          </Link>
        </div>

        {latestInterview ? (
          <div className="pt-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            <div className="min-w-0">
              <div className="text-xs text-slate-500">Latest Session Role</div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-200 truncate">{latestInterview.targetRole}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Overall Score</div>
              <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                <AnimatedNumber value={latestInterview.overallScore} suffix="/100" />
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Readiness Tier</div>
              <Badge variant={latestInterview.overallScore >= 75 ? 'success' : 'warning'}>
                {latestInterview.readinessAssessment.replace(/_/g, ' ')}
              </Badge>
            </div>
            <div>
              <div className="text-xs text-slate-500">Status</div>
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300 capitalize">{latestInterview.status}</div>
            </div>
          </div>
        ) : (
          <div className="pt-4 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-slate-500" />
            <span>No interview sessions completed yet. Start your first session to receive instant rubric evaluations!</span>
          </div>
        )}
      </Card>
    </div>
  );
};

