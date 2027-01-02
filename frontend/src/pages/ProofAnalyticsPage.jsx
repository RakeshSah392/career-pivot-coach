import React, { useState, useEffect, useCallback } from 'react';
import {
  TrendingUp,
  FileCheck,
  BarChart2,
  MessageSquare,
  Code2,
  Gamepad2,
  Briefcase,
  Flame,
  Map,
  Download,
  Printer,
  Cpu,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { trackerApi } from '../api/client.js';
import { Card, Badge, Button, ProgressBar, Alert, AnalyticsSkeleton, AnimatedNumber } from '../components/UI.jsx';
import { AiObservabilityModal } from '../components/system/AiObservabilityModal.jsx';
import { UnderTheHoodBadge } from '../components/system/UnderTheHoodBadge.jsx';

const LiftCard = ({ title, icon: Icon, before, after, delta, unit = '%', subtitle }) => {
  const hasData = before !== null && after !== null;
  return (
    <Card className="border-slate-200 dark:border-slate-800 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
          <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          {title}
        </div>
        {hasData ? (
          <Badge variant={delta > 0 ? 'success' : delta < 0 ? 'danger' : 'neutral'}>
            {delta >= 0 ? `+${delta}${unit}` : `${delta}${unit}`}
          </Badge>
        ) : (
          <Badge variant="neutral">No Baseline Yet</Badge>
        )}
      </div>

      {hasData ? (
        <>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[10px] uppercase text-slate-500 dark:text-slate-500">First</div>
              <div className="text-xl font-bold text-slate-600 dark:text-slate-400">
                <AnimatedNumber value={before} suffix={unit} />
              </div>
            </div>
            <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-1" />
            <div className="text-right">
              <div className="text-[10px] uppercase text-emerald-700 dark:text-emerald-400">Latest</div>
              <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                <AnimatedNumber value={after} suffix={unit} />
              </div>
            </div>
          </div>
          <ProgressBar progress={Math.max(0, Math.min(100, after))} color="emerald" />
        </>
      ) : (
        <div className="text-xs text-slate-500 dark:text-slate-500 py-3">
          Run at least one session to capture your measurable baseline.
        </div>
      )}

      {subtitle && <div className="text-[11px] text-slate-600 dark:text-slate-400">{subtitle}</div>}
    </Card>
  );
};

export const ProofAnalyticsPage = () => {
  const { email, candidate } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [aiObsOpen, setAiObsOpen] = useState(false);

  const handleDownloadProofReport = () => {
    if (!data) return;
    const lines = [
      `# Career Pivot Coach — Verified Readiness & Proof Report`,
      `Candidate: ${candidate?.fullName || email}`,
      `Target Role: ${candidate?.targetRole || 'Software Engineer'}`,
      `Generated: ${new Date().toISOString()}`,
      ``,
      `## Before / After Measured Lifts`,
      `- **ATS Resume Score:** ${data.ats?.before ?? 'N/A'} -> ${data.ats?.after ?? 'N/A'} (Delta: ${data.ats?.delta ?? 0} pts)`,
      `- **Skill Gap Readiness:** ${data.readiness?.before ?? 'N/A'}% -> ${data.readiness?.after ?? 'N/A'}% (Delta: ${data.readiness?.delta ?? 0}%)`,
      `- **Mock Interview Score:** ${data.interviews?.before ?? 'N/A'} -> ${data.interviews?.after ?? 'N/A'} (Delta: ${data.interviews?.delta ?? 0} pts, ${data.interviews?.completedCount ?? 0} completed)`,
      ``,
      `## Preparation & Execution Evidence`,
      `- **Learning Roadmap:** ${data.roadmap?.completed ?? 0}/${data.roadmap?.total ?? 0} milestones (${data.roadmap?.progressPercent ?? 0}%)`,
      `- **DSA & Practice Solved:** ${data.practice?.solved ?? 0} solved | Study Streak: ${data.practice?.studyStreakDays ?? 0} days`,
      `- **Brain-Break Best High Score:** ${data.games?.bestHighScore ?? 0} (${data.games?.totalPlays ?? 0} total plays)`,
      `- **Job Application Funnel:** ${data.funnel?.total ?? 0} tracked (Saved: ${data.funnel?.saved ?? 0}, Applied: ${data.funnel?.applied ?? 0}, Interview: ${data.funnel?.interview ?? 0}, Offer: ${data.funnel?.offer ?? 0})`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `readiness-proof-report.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const loadAnalytics = useCallback(async () => {
    if (!email) return;
    setLoading(true);
    try {
      const res = await trackerApi.getAnalytics(email);
      setData(res?.data || null);
    } catch (err) {
      setErrorMsg(err.message || 'Could not load proof analytics.');
    } finally {
      setLoading(false);
    }
  }, [email]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return <AnalyticsSkeleton />;
  }

  return (
    <div className="max-w-6xl mx-auto py-6 space-y-6 animate-fade-in-up">
      <div className="pb-4 border-b border-slate-200/75 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" /> Before / After Proof Analytics
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Real measured baseline-vs-latest lifts across ATS scores, Skill Gap Readiness, Mock Interviews, DSA Solved, and Applications.
          </p>
          <div className="mt-2">
            <UnderTheHoodBadge
              title="Proof Analytics Aggregation Pipeline"
              steps={[
                'Aggregates chronological MongoDB snapshots (TailoredResume, SkillGapAnalysis, InterviewSession, DsaProgress, JobApplication).',
                'Computes exact first-vs-latest deltas with zero fabricated metrics.',
                'Exports portable Markdown or PDF Readiness Proof Reports for recruiters.',
              ]}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
          <Button variant="secondary" size="sm" onClick={() => setAiObsOpen(true)}>
            <Cpu className="w-3.5 h-3.5 mr-1.5" /> AI Telemetry
          </Button>
          {data && (
            <>
              <Button variant="secondary" size="sm" onClick={handleDownloadProofReport}>
                <Download className="w-3.5 h-3.5 mr-1.5" /> Export .MD
              </Button>
              <Button variant="primary" size="sm" onClick={() => window.print()}>
                <Printer className="w-3.5 h-3.5 mr-1.5" /> Print / PDF Report
              </Button>
            </>
          )}
        </div>
      </div>

      {errorMsg && <Alert type="danger" message={errorMsg} />}

      {data && (
        <>
          {/* 3 Primary Before vs After Lift Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <LiftCard
              title="ATS Resume Score"
              icon={FileCheck}
              before={data.ats.before}
              after={data.ats.after}
              delta={data.ats.delta}
              unit=" pts"
              subtitle={`${data.ats.runs} tailored resume run(s)`}
            />
            <LiftCard
              title="Skill Gap Readiness"
              icon={BarChart2}
              before={data.readiness.before}
              after={data.readiness.after}
              delta={data.readiness.delta}
              unit="%"
              subtitle={`${data.readiness.runs} gap analysis run(s)`}
            />
            <LiftCard
              title="Mock Interview Score"
              icon={MessageSquare}
              before={data.interviews.before}
              after={data.interviews.after}
              delta={data.interviews.delta}
              unit=" pts"
              subtitle={`${data.interviews.sessions} scored session(s)`}
            />
          </div>

          {/* Learning, Practice & Games Snapshot */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                <Map className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Roadmap Milestones
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                {data.roadmap.completedMilestones}/{data.roadmap.totalMilestones}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-500 mt-1">
                Latest: {data.roadmap.latestProgressPercentage}%
              </div>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                <Code2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Questions Solved
              </div>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {data.practice.solved}/250
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-500 mt-1">
                Revisit queue: {data.practice.revisit}
              </div>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Study Streak
              </div>
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                {data.practice.studyStreakDays}d
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-500 mt-1">
                Bookmarks: {data.practice.bookmarked}
              </div>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                <Gamepad2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" /> Brain-Break Best
              </div>
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {data.games.bestHighScore}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-500 mt-1">
                Total plays: {data.games.totalPlays}
              </div>
            </Card>
          </div>

          {/* Job Application Funnel */}
          <Card>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Job Application Funnel ({data.funnel.total} tracked)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              {[
                { label: 'Saved', value: data.funnel.saved, cls: 'text-slate-700 dark:text-slate-300' },
                { label: 'Applied', value: data.funnel.applied, cls: 'text-indigo-600 dark:text-indigo-400' },
                { label: 'Interview', value: data.funnel.interview, cls: 'text-amber-600 dark:text-amber-400' },
                { label: 'Offer', value: data.funnel.offer, cls: 'text-emerald-600 dark:text-emerald-400' },
                { label: 'Rejected', value: data.funnel.rejected, cls: 'text-rose-600 dark:text-rose-400' },
              ].map((s) => (
                <div key={s.label} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className={`text-2xl font-bold ${s.cls}`}>{s.value}</div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
      <AiObservabilityModal isOpen={aiObsOpen} onClose={() => setAiObsOpen(false)} />
    </div>
  );
};
