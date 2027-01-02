import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  MessageSquare,
  Sparkles,
  FileCheck2,
} from 'lucide-react';
import { Button, Badge } from '../UI.jsx';

const RUBRIC_LABELS = [
  { key: 'technicalDepth', label: 'Technical Depth' },
  { key: 'problemSolving', label: 'Problem Solving' },
  { key: 'codeQuality', label: 'Code Quality' },
  { key: 'edgeCases', label: 'Edge Cases' },
  { key: 'communication', label: 'Communication' },
];

const getVerdictVariant = (verdict) => {
  if (verdict === 'Strong Hire' || verdict === 'Hire') return 'success';
  if (verdict === 'Lean Hire') return 'warning';
  return 'danger';
};

const getBarColor = (score) => {
  if (score >= 80) return 'bg-gradient-to-r from-[#00E5E5] via-[#00D9D5] to-[#269BFF]';
  if (score >= 65) return 'bg-gradient-to-r from-[#269BFF] via-[#477CFF] to-[#7958F5]';
  if (score >= 50) return 'bg-gradient-to-r from-[#7958F5] to-[#A33CF2]';
  return 'bg-gradient-to-r from-[#A33CF2] via-[#E000E8] to-[#F000C8]';
};

/**
 * Phase 4 Hiring-Grade Post-Interview Report:
 * - Hire Verdict & 5-Dimension Rubric Bars
 * - Delivery Metrics (Words, Fillers, STAR Check)
 * - Side-by-Side Candidate Answer vs. Senior-Level Ideal Answer
 * - Retry Weak Topics Action Loop
 */
const HireReportSection = ({ session, onRetryWeakTopics, retrying }) => {
  const [expandedQuestionId, setExpandedQuestionId] = useState(null);

  if (!session || session.status !== 'completed') return null;

  const summary = session.summaryFeedback || {};
  const rubric5D = summary.rubric5DAverages || {
    technicalDepth: 0,
    problemSolving: 0,
    codeQuality: 0,
    edgeCases: 0,
    communication: 0,
  };
  const delivery = summary.deliverySummary || {
    totalWords: 0,
    avgWordsPerAnswer: 0,
    totalFillers: 0,
    starPassedCount: 0,
    starTotalCount: 0,
  };
  const weakSkills = summary.weakSkills || [];
  const weakSubtopics = summary.weakSubtopics || [];
  const hireVerdict = session.hireVerdict || 'Pending';

  const answeredQuestions = (session.questions || []).filter((q) => Boolean(q.userAnswer));

  return (
    <div className="space-y-4 mt-4">
      {/* 5-Dimension Rubric & Delivery Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 5-Dimension Hire Rubric */}
        <div className="lg:col-span-2 p-4 rounded-2xl liquid-surface liquid-border">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#477CFF] dark:text-[#00E5E5]" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#080808] dark:text-white">
                5-Dimension Hire Rubric
              </h4>
            </div>
            <Badge variant={getVerdictVariant(hireVerdict)}>
              Verdict: {hireVerdict}
            </Badge>
          </div>

          <div className="space-y-2.5">
            {RUBRIC_LABELS.map(({ key, label }) => {
              const score = Math.max(0, Math.min(100, Number(rubric5D[key] || 0)));
              return (
                <div key={key}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{score}/100</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${getBarColor(score)}`}
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Delivery & Behavioral Metrics */}
        <div className="p-4 rounded-2xl liquid-surface flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <MessageSquare className="w-4 h-4 text-[#00a8b5] dark:text-[#00E5E5]" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#080808] dark:text-white">
                Delivery & Communication
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Avg Words / Answer</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {delivery.avgWordsPerAnswer || 0}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Filler Words</p>
                <p className={`text-lg font-bold ${delivery.totalFillers > 5 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  {delivery.totalFillers || 0}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Total Words</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {delivery.totalWords || 0}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">STAR Structure</p>
                <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                  {delivery.starTotalCount > 0
                    ? `${delivery.starPassedCount}/${delivery.starTotalCount}`
                    : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {(weakSkills.length > 0 || weakSubtopics.length > 0) && onRetryWeakTopics && (
            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mb-2">
                Weak areas detected ({weakSkills.slice(0, 3).join(', ') || `${weakSubtopics.length} subtopics`} &lt; 70/100)
              </p>
              <Button
                variant="primary"
                size="sm"
                className="w-full"
                isLoading={retrying}
                onClick={() => onRetryWeakTopics(weakSkills)}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry Weak Topics
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Side-by-Side Ideal Answer Breakdown */}
      {answeredQuestions.length > 0 && (
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Side-by-Side Answer Review & Senior Ideal Answers
              </h4>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Click any question to compare
            </span>
          </div>

          <div className="space-y-2.5">
            {answeredQuestions.map((q, idx) => {
              const qScore = q.evaluation?.overallQuestionScore ?? 0;
              const isOpen = expandedQuestionId === q.questionId;
              const missed = q.evaluation?.improvements || [];
              const dm = q.evaluation?.deliveryMetrics;

              return (
                <div
                  key={q.questionId}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedQuestionId(isOpen ? null : q.questionId)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left bg-slate-50/80 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                          Q{idx + 1} · {q.targetSkill}
                        </span>
                        {q.subtopic && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono">
                            {q.subtopic}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                        {q.prompt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={qScore >= 75 ? 'success' : qScore >= 55 ? 'warning' : 'danger'}>
                        {qScore}/100
                      </Badge>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="p-3.5 space-y-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                            Your Answer
                          </p>
                          <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                            {q.userAnswer}
                          </p>
                          {dm && (
                            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                              {dm.wordCount} words · {dm.fillerCount} filler(s)
                              {dm.starCheck?.isBehavioral
                                ? ` · STAR: ${dm.starCheck.passed ? 'Passed' : `Missing ${dm.starCheck.missingComponents?.join(', ')}`}`
                                : ''}
                            </p>
                          )}
                        </div>

                        <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/30">
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                              Senior-Level Ideal Answer
                            </p>
                          </div>
                          <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                            {q.sampleAnswerOutline || 'Focus on concrete mechanisms, failure modes, and measurable trade-offs.'}
                          </p>
                        </div>
                      </div>

                      {missed.length > 0 && (
                        <div className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-500/30">
                          <p className="text-[11px] font-bold text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Exact Missed Points & Improvements
                          </p>
                          <ul className="space-y-1">
                            {missed.map((item, mIdx) => (
                              <li key={mIdx} className="text-xs text-amber-900 dark:text-amber-200 flex items-start gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default HireReportSection;
