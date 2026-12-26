import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bug,
  Terminal,
  Gauge,
  AlertOctagon,
  Briefcase,
  Brain,
  Users,
  Eye,
  EyeOff,
  Lightbulb,
  MessageSquare,
} from 'lucide-react';
import {
  CHALLENGE_STACKS,
  CHALLENGE_CATEGORIES,
  getChallengesForStack,
  STACK_CHALLENGES,
  COMMON_CHALLENGES,
} from '../../data/interviewChallenges/index.js';
import { Card, Button, Badge } from '../UI.jsx';
import { SolutionCodeBlock } from './SolutionCodeBlock.jsx';

const CATEGORY_META = {
  common: { icon: Users, color: 'text-emerald-700 dark:text-emerald-300', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
  find_bug: { icon: Bug, color: 'text-rose-700 dark:text-rose-300', bg: 'bg-rose-50 dark:bg-rose-500/10' },
  predict_output: { icon: Terminal, color: 'text-indigo-700 dark:text-indigo-300', bg: 'bg-indigo-50 dark:bg-indigo-500/10' },
  complexity: { icon: Gauge, color: 'text-amber-700 dark:text-amber-300', bg: 'bg-amber-50 dark:bg-amber-500/10' },
  edge_cases: { icon: AlertOctagon, color: 'text-orange-700 dark:text-orange-300', bg: 'bg-orange-50 dark:bg-orange-500/10' },
  scenario: { icon: Briefcase, color: 'text-purple-700 dark:text-purple-300', bg: 'bg-purple-50 dark:bg-purple-500/10' },
  logical: { icon: Brain, color: 'text-cyan-700 dark:text-cyan-300', bg: 'bg-cyan-50 dark:bg-cyan-500/10' },
};

/**
 * InterviewChallengesExplorer
 *
 * Role-specific real interview challenge sections per tech stack:
 * Common for All, Find & Fix the Bug, Predict Output, Big-O Complexity,
 * Edge Cases, Real-World Scenarios, and Logical/Conceptual Questions.
 */
export const InterviewChallengesExplorer = () => {
  const [selectedStack, setSelectedStack] = useState('mern');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [revealedIds, setRevealedIds] = useState({});

  const challenges = useMemo(
    () => getChallengesForStack(selectedStack, selectedCategory),
    [selectedStack, selectedCategory]
  );

  const stackCounts = useMemo(() => {
    const map = {};
    for (const s of CHALLENGE_STACKS) {
      map[s.id] = STACK_CHALLENGES.filter((c) => c.stack === s.id).length;
    }
    return map;
  }, []);

  const toggleReveal = (id) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeStackMeta = CHALLENGE_STACKS.find((s) => s.id === selectedStack);

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <Card className="border-indigo-200 dark:border-indigo-500/30 bg-gradient-to-br from-indigo-50/60 to-white dark:from-slate-900 dark:to-indigo-950/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Role-Specific Interview Challenges ({STACK_CHALLENGES.length + COMMON_CHALLENGES.length} Verified Drills)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Hand-verified Bug Hunts, Predict-the-Output, Big-O Complexity, Edge Cases, Scenarios, Logical Q&amp;A, and Common HR prompts — strictly scoped to your chosen stack.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Link to="/interviews">
              <Button size="sm" variant="primary" icon={MessageSquare}>
                Mock Interview
              </Button>
            </Link>
            <Link to="/tips">
              <Button size="sm" variant="outline" icon={Lightbulb}>
                Stuck? Recovery Tips
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Tech Stack Selector */}
      <div className="space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          1. Choose Your Tech Stack (Zero unrelated cloud/DevOps filler)
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CHALLENGE_STACKS.map((stack) => {
            const active = selectedStack === stack.id;
            return (
              <button
                key={stack.id}
                type="button"
                onClick={() => {
                  setSelectedStack(stack.id);
                  setSelectedCategory('all');
                }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-indigo-500 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700 dark:hover:border-indigo-500'
                }`}
              >
                {stack.shortLabel} ({stackCounts[stack.id] || 0})
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          2. Pick Challenge Type for {activeStackMeta?.label}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CHALLENGE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-purple-500 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-800 dark:hover:border-purple-500'
                }`}
              >
                {cat.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Challenge Cards */}
      <div className="space-y-3">
        {challenges.length === 0 ? (
          <Card>
            <p className="text-xs text-slate-600 dark:text-slate-400 text-center py-6">
              No challenges in this exact category for {activeStackMeta?.label} yet — switch to &ldquo;All Sections&rdquo; or run a live AI Mock Interview!
            </p>
          </Card>
        ) : (
          challenges.map((item) => {
            const revealed = !!revealedIds[item.id];
            const meta = CATEGORY_META[item.category] || CATEGORY_META.logical;
            const Icon = meta.icon;

            return (
              <Card key={item.id} className="border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${meta.bg} ${meta.color}`}
                      >
                        <Icon className="w-3 h-3" />
                        {CHALLENGE_CATEGORIES.find((c) => c.id === item.category)?.label || item.category}
                      </span>
                      <Badge
                        variant={
                          item.difficulty === 'Easy'
                            ? 'success'
                            : item.difficulty === 'Hard'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {item.difficulty}
                      </Badge>
                      {item.stack === 'common' && <Badge variant="neutral">All Roles</Badge>}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                      {item.prompt}
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant={revealed ? 'primary' : 'outline'}
                    icon={revealed ? EyeOff : Eye}
                    onClick={() => toggleReveal(item.id)}
                    className="shrink-0"
                  >
                    {revealed ? 'Hide Answer' : 'Reveal Answer'}
                  </Button>
                </div>

                {item.code && <SolutionCodeBlock code={item.code} section={item.stack} />}

                {revealed && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-100 leading-relaxed">
                      <strong className="text-emerald-800 dark:text-emerald-300">Answer: </strong>
                      {item.answer}
                    </div>

                    {item.fixCode && (
                      <div>
                        <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 mb-1">
                          Clean Fix
                        </div>
                        <SolutionCodeBlock code={item.fixCode} section={item.stack} />
                      </div>
                    )}

                    {item.sampleScript && (
                      <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-950 dark:bg-indigo-500/10 dark:border-indigo-500/30 dark:text-indigo-100 italic leading-relaxed">
                        <strong className="not-italic text-indigo-700 dark:text-indigo-300">Sample Script: </strong>
                        {item.sampleScript}
                      </div>
                    )}

                    {item.explanation && (
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300">
                        <strong className="text-slate-900 dark:text-white">Why it matters: </strong>
                        {item.explanation}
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
  );
};
