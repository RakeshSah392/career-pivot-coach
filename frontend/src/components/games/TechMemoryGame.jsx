import React, { useState } from 'react';
import { Brain, RotateCcw, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button, Badge } from '../UI.jsx';
import { practiceApi } from '../../api/client.js';
import { pickNonRepeatingItems, shuffleArray } from './shuffle.js';

const LOCAL_POOL = [
  { id: 'tm-01', term: 'BFS', def: 'Shortest unweighted path' },
  { id: 'tm-02', term: 'LRU Cache', def: 'Map + Doubly Linked List' },
  { id: 'tm-03', term: 'HNSW', def: 'Fast ANN vector graph' },
  { id: 'tm-04', term: 'Idempotency', def: 'Safe duplicate retries' },
  { id: 'tm-05', term: 'Playwright Trace', def: 'Debug flaky CI specs' },
  { id: 'tm-06', term: 'Outbox Pattern', def: 'Atomic DB + event write' },
  { id: 'tm-07', term: 'MVCC', def: 'Snapshot reads w/o locks' },
  { id: 'tm-08', term: 'Readiness Probe', def: 'Gate K8s pod traffic' },
  { id: 'tm-09', term: 'Liveness Probe', def: 'Restart deadlocked pod' },
  { id: 'tm-10', term: 'Union-Find', def: 'Disjoint set connectivity' },
  { id: 'tm-11', term: 'Consistent Hash', def: 'Minimal cache key remap' },
  { id: 'tm-12', term: 'AbortController', def: 'Cancel stale fetch calls' },
  { id: 'tm-13', term: 'Circuit Breaker', def: 'Fast-fail dead services' },
  { id: 'tm-14', term: 'BM25 + Dense', def: 'Hybrid RAG retrieval' },
  { id: 'tm-15', term: 'Argon2id', def: 'Memory-hard password hash' },
  { id: 'tm-16', term: 'ESR Rule', def: 'Equality, Sort, Range' },
  { id: 'tm-17', term: 'Dead Letter Queue', def: 'Isolate poison messages' },
  { id: 'tm-18', term: 'storageState', def: 'Reuse Playwright auth' },
];

const ROUND_PAIRS = 6;

const buildColumnsFromPairs = (pairs) => ({
  terms: shuffleArray(pairs.map((p) => ({ pairId: p.id, label: p.term }))),
  defs: shuffleArray(pairs.map((p) => ({ pairId: p.id, label: p.def }))),
  pairCount: pairs.length,
});

/**
 * Skill-based Term -> Definition Matcher (100% skill, zero blind "?" luck).
 */
export const TechMemoryGame = ({ email, onComplete }) => {
  const [deckState, setDeckState] = useState(() => {
    const { items, nextRecentIds } = pickNonRepeatingItems(LOCAL_POOL, ROUND_PAIRS, []);
    return {
      ...buildColumnsFromPairs(items),
      recentIds: nextRecentIds,
      label: 'Local Shuffled',
    };
  });
  const [loadingAi, setLoadingAi] = useState(false);

  const [selectedTerm, setSelectedTerm] = useState(null);
  const [selectedDef, setSelectedDef] = useState(null);
  const [wrongPair, setWrongPair] = useState(null);
  const [matched, setMatched] = useState([]);
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const done = matched.length === deckState.pairCount;

  const resetWithPairs = (pairs, label, nextRecentIds = deckState.recentIds) => {
    setDeckState({
      ...buildColumnsFromPairs(pairs),
      recentIds: nextRecentIds,
      label,
    });
    setSelectedTerm(null);
    setSelectedDef(null);
    setWrongPair(null);
    setMatched([]);
    setMistakes(0);
    setStreak(0);
    setBestStreak(0);
  };

  const restartLocal = () => {
    const { items, nextRecentIds } = pickNonRepeatingItems(
      LOCAL_POOL,
      ROUND_PAIRS,
      deckState.recentIds
    );
    resetWithPairs(items, 'Local Shuffled', nextRecentIds);
  };

  const startAiRound = async () => {
    if (!email) {
      restartLocal();
      return;
    }
    setLoadingAi(true);
    try {
      const res = await practiceApi.generateGameRound(email, 'tech_memory', {
        count: ROUND_PAIRS,
        consentToAiProcessing: true,
      });
      if (res?.data?.isAiGenerated && res.data.items?.length >= 4) {
        resetWithPairs(res.data.items, 'Fresh AI Round');
      } else {
        restartLocal();
      }
    } catch {
      restartLocal();
    } finally {
      setLoadingAi(false);
    }
  };

  const evaluatePair = (termId, defId) => {
    if (termId === defId) {
      const nextMatched = [...matched, termId];
      const nextStreak = streak + 1;
      const nextBest = Math.max(bestStreak, nextStreak);
      setMatched(nextMatched);
      setStreak(nextStreak);
      setBestStreak(nextBest);
      setSelectedTerm(null);
      setSelectedDef(null);
      setWrongPair(null);
      if (nextMatched.length === deckState.pairCount) {
        const finalScore = Math.max(30, 120 - mistakes * 10);
        onComplete?.({ score: finalScore, streak: nextBest });
      }
    } else {
      setMistakes((m) => m + 1);
      setStreak(0);
      setWrongPair({ termId, defId });
      setTimeout(() => {
        setWrongPair(null);
        setSelectedTerm(null);
        setSelectedDef(null);
      }, 550);
    }
  };

  const handleSelectTerm = (pairId) => {
    if (done || wrongPair || matched.includes(pairId)) return;
    if (selectedDef) {
      evaluatePair(pairId, selectedDef);
    } else {
      setSelectedTerm((prev) => (prev === pairId ? null : pairId));
    }
  };

  const handleSelectDef = (pairId) => {
    if (done || wrongPair || matched.includes(pairId)) return;
    if (selectedTerm) {
      evaluatePair(selectedTerm, pairId);
    } else {
      setSelectedDef((prev) => (prev === pairId ? null : pairId));
    }
  };

  if (done) {
    const score = Math.max(30, 120 - mistakes * 10);
    return (
      <div className="text-center space-y-4 py-4">
        <Brain className="w-10 h-10 text-purple-500 mx-auto" />
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">All Pairs Matched!</h3>
        <div className="flex justify-center gap-3">
          <Badge variant="success">Score: {score}</Badge>
          <Badge variant="warning">Best Streak: {bestStreak}</Badge>
          <Badge variant="neutral">Mistakes: {mistakes}</Badge>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="sm" onClick={restartLocal} icon={RotateCcw}>Shuffle Again</Button>
          <Button size="sm" variant="outline" isLoading={loadingAi} onClick={startAiRound} icon={Sparkles}>
            Fresh AI Round
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-700 dark:text-slate-300 font-medium">
            Click a Term (left), then click its Definition (right) — 100% skill, zero luck
          </span>
          <Badge variant="neutral">{deckState.label}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            isLoading={loadingAi}
            onClick={startAiRound}
            icon={Sparkles}
          >
            Fresh AI Round
          </Button>
          <Badge variant="primary">
            Matched: {matched.length}/{deckState.pairCount}
          </Badge>
          <Badge variant="warning">Streak: {streak}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Left Column: Terms */}
        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            1. Tech Term
          </div>
          {deckState.terms.map((item) => {
            const isMatched = matched.includes(item.pairId);
            const isSelected = selectedTerm === item.pairId;
            const isWrong = wrongPair?.termId === item.pairId;
            return (
              <button
                key={`term_${item.pairId}`}
                type="button"
                disabled={isMatched}
                onClick={() => handleSelectTerm(item.pairId)}
                className={`w-full px-3 py-2.5 rounded-xl border text-xs font-bold text-left flex items-center justify-between transition-all cursor-pointer disabled:cursor-default ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-500/50 dark:text-emerald-200'
                    : isWrong
                    ? 'bg-rose-50 border-rose-500 text-rose-800 dark:bg-rose-500/20 dark:border-rose-500 dark:text-rose-200'
                    : isSelected
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                    : 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:hover:border-indigo-500'
                }`}
              >
                <span>{item.label}</span>
                {isMatched && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Right Column: Definitions */}
        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            2. Matching Definition
          </div>
          {deckState.defs.map((item) => {
            const isMatched = matched.includes(item.pairId);
            const isSelected = selectedDef === item.pairId;
            const isWrong = wrongPair?.defId === item.pairId;
            return (
              <button
                key={`def_${item.pairId}`}
                type="button"
                disabled={isMatched}
                onClick={() => handleSelectDef(item.pairId)}
                className={`w-full px-3 py-2.5 rounded-xl border text-xs font-medium text-left flex items-center justify-between transition-all cursor-pointer disabled:cursor-default ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-500/50 dark:text-emerald-200'
                    : isWrong
                    ? 'bg-rose-50 border-rose-500 text-rose-800 dark:bg-rose-500/20 dark:border-rose-500 dark:text-rose-200'
                    : isSelected
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                    : 'bg-slate-50 border-slate-300 text-slate-800 hover:border-indigo-500 dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200 dark:hover:border-indigo-500'
                }`}
              >
                <span>{item.label}</span>
                {isMatched && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
