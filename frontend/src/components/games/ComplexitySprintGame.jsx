import React, { useState, useEffect } from 'react';
import { Timer, RotateCcw, Zap, Sparkles } from 'lucide-react';
import { Button, Badge } from '../UI.jsx';
import { practiceApi } from '../../api/client.js';
import { pickNonRepeatingItems, shuffleOptions } from './shuffle.js';

const LOCAL_POOL = [
  { id: 'cs-01', task: 'HashMap average lookup', answer: 'O(1)', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'] },
  { id: 'cs-02', task: 'Binary search on sorted array', answer: 'O(log n)', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'] },
  { id: 'cs-03', task: 'Merge sort worst-case time', answer: 'O(n log n)', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'] },
  { id: 'cs-04', task: 'BFS traversal of graph (V, E)', answer: 'O(V + E)', options: ['O(V)', 'O(E)', 'O(V + E)', 'O(V · E)'] },
  { id: 'cs-05', task: 'Two Sum via brute-force nested loops', answer: 'O(n²)', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'] },
  { id: 'cs-06', task: 'Kadane maximum subarray time', answer: 'O(n)', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'] },
  { id: 'cs-07', task: 'Generate all subsets of length n', answer: 'O(n · 2ⁿ)', options: ['O(n²)', 'O(n log n)', 'O(n · 2ⁿ)', 'O(n!)'] },
  { id: 'cs-08', task: 'Trie search for word of length L', answer: 'O(L)', options: ['O(1)', 'O(L)', 'O(log n)', 'O(n · L)'] },
  { id: 'cs-09', task: 'Generate all permutations of n items', answer: 'O(n · n!)', options: ['O(2ⁿ)', 'O(n²)', 'O(n · n!)', 'O(n log n)'] },
  { id: 'cs-10', task: 'Min-Heap push / pop operation', answer: 'O(log n)', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'] },
  { id: 'cs-11', task: 'Array access by integer index', answer: 'O(1)', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'] },
  { id: 'cs-12', task: 'Build a binary heap from n elements', answer: 'O(n)', options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'] },
  { id: 'cs-13', task: 'Balanced BST insert / search', answer: 'O(log n)', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'] },
  { id: 'cs-14', task: 'QuickSort worst-case time (bad pivot)', answer: 'O(n²)', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'] },
  { id: 'cs-15', task: 'Dijkstra with binary min-heap', answer: 'O((V+E) log V)', options: ['O(V)', 'O(V + E)', 'O((V+E) log V)', 'O(V³)'] },
  { id: 'cs-16', task: 'Bucket sort for top-K frequent items', answer: 'O(n)', options: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'] },
  { id: 'cs-17', task: '2D DP Edit Distance (strings m, n)', answer: 'O(m · n)', options: ['O(m + n)', 'O(m · n)', 'O(n log m)', 'O(2^m)'] },
  { id: 'cs-18', task: 'Union-Find with path compression + rank', answer: 'O(α(n))', options: ['O(α(n))', 'O(n)', 'O(n log n)', 'O(n²)'] },
  { id: 'cs-19', task: 'Sliding window max via monotonic deque', answer: 'O(n)', options: ['O(n)', 'O(n · k)', 'O(n log k)', 'O(k²)'] },
  { id: 'cs-20', task: 'Bellman-Ford shortest path (V, E)', answer: 'O(V · E)', options: ['O(V + E)', 'O(E log V)', 'O(V · E)', 'O(V)'] },
];

export const ComplexitySprintGame = ({ email, onComplete }) => {
  const [deckState, setDeckState] = useState(() => {
    const { items, nextRecentIds } = pickNonRepeatingItems(LOCAL_POOL, 12, []);
    return {
      items: items.map(shuffleOptions),
      recentIds: nextRecentIds,
      label: 'Local Shuffled',
    };
  });
  const [loadingAi, setLoadingAi] = useState(false);

  const [timeLeft, setTimeLeft] = useState(45);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [done, setDone] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (done) return undefined;
    if (timeLeft <= 0) {
      setDone(true);
      onComplete?.({ score, streak: bestStreak });
      return undefined;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timeLeft, done, score, bestStreak, onComplete]);

  const deck = deckState.items;
  const engineLabel = deckState.label;
  const current = deck[idx % deck.length];

  const resetWithDeck = (items, label, nextRecentIds = deckState.recentIds) => {
    setDeckState({
      items: items.map(shuffleOptions),
      recentIds: nextRecentIds,
      label,
    });
    setTimeLeft(45);
    setIdx(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setDone(false);
    setFeedback('');
  };

  const restartLocal = () => {
    const { items, nextRecentIds } = pickNonRepeatingItems(
      LOCAL_POOL,
      12,
      deckState.recentIds
    );
    resetWithDeck(items, 'Local Shuffled', nextRecentIds);
  };

  const startAiRound = async () => {
    if (!email) {
      restartLocal();
      return;
    }
    setLoadingAi(true);
    try {
      const res = await practiceApi.generateGameRound(email, 'complexity_sprint', {
        count: 10,
        consentToAiProcessing: true,
      });
      if (res?.data?.isAiGenerated && res.data.items?.length >= 3) {
        resetWithDeck(res.data.items, 'Fresh AI Round');
      } else {
        restartLocal();
      }
    } catch {
      restartLocal();
    } finally {
      setLoadingAi(false);
    }
  };

  const handleAnswer = (opt) => {
    if (done || !current) return;
    const correct = opt === current.answer;
    const nextStreak = correct ? streak + 1 : 0;
    const nextBest = Math.max(bestStreak, nextStreak);
    const nextScore = correct ? score + 10 + streak * 3 : Math.max(0, score - 2);
    setStreak(nextStreak);
    setBestStreak(nextBest);
    setScore(nextScore);
    setFeedback(correct ? `Nice! ${current.answer}` : `Was ${current.answer}`);
    setIdx((i) => i + 1);
  };

  if (done) {
    return (
      <div className="text-center space-y-4 py-4">
        <Zap className="w-10 h-10 text-indigo-500 mx-auto" />
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Time’s Up!</h3>
        <div className="flex justify-center gap-3">
          <Badge variant="success">Score: {score}</Badge>
          <Badge variant="purple">Best Streak: {bestStreak}</Badge>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="sm" onClick={restartLocal} icon={RotateCcw}>Sprint Again</Button>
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
        <div className="flex items-center gap-2">
          <span
            className={`font-mono font-bold flex items-center gap-1 ${
              timeLeft <= 10 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            <Timer className="w-4 h-4" /> {timeLeft}s
          </span>
          <Badge variant="neutral">{engineLabel}</Badge>
        </div>
        <div className="flex items-center gap-2">
          {feedback && (
            <span className="text-[11px] text-slate-600 dark:text-slate-400">{feedback}</span>
          )}
          <Button
            size="sm"
            variant="outline"
            isLoading={loadingAi}
            onClick={startAiRound}
            icon={Sparkles}
          >
            Fresh AI Round
          </Button>
          <Badge variant="primary">Score: {score}</Badge>
          <Badge variant="warning">{streak}×</Badge>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center">
        <div className="text-[11px] uppercase text-slate-500 dark:text-slate-400 mb-1">
          Time Complexity of
        </div>
        <div className="text-base font-bold text-slate-900 dark:text-white">{current.task}</div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {current.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => handleAnswer(opt)}
            className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-indigo-500 text-sm font-mono font-bold text-indigo-700 dark:text-indigo-200 transition-colors cursor-pointer"
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};
