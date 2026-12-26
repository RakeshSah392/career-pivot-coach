import React, { useState } from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';
import { Button, Badge } from '../UI.jsx';
import { practiceApi } from '../../api/client.js';
import { pickNonRepeatingItems, shuffleOptions } from './shuffle.js';

const LOCAL_POOL = [
  { id: 'pm-01', clue: 'Shortest path in an unweighted grid or maze', answer: 'BFS Queue', options: ['BFS Queue', 'Two Pointers', 'Union-Find', 'Prefix Sum'] },
  { id: 'pm-02', clue: 'Count subarrays summing to K (negatives allowed)', answer: 'Prefix Sum + HashMap', options: ['Sliding Window', 'Prefix Sum + HashMap', 'Binary Search', 'Greedy'] },
  { id: 'pm-03', clue: 'Order courses with prerequisites & detect cycles', answer: 'Topological Sort', options: ['Dijkstra', 'Topological Sort', 'Backtracking', 'Two Heaps'] },
  { id: 'pm-04', clue: 'Min eating speed K to finish piles within H hours', answer: 'Binary Search on Answer', options: ['Trie', 'Binary Search on Answer', 'Kadane', 'Union-Find'] },
  { id: 'pm-05', clue: 'Dynamic connectivity across graph edges', answer: 'Union-Find', options: ['Union-Find', 'Monotonic Stack', 'Sliding Window', 'Prefix Sum'] },
  { id: 'pm-06', clue: 'Retrieve exact error codes + semantic docs in RAG', answer: 'Hybrid Search (BM25 + Vector)', options: ['Pure Cosine Similarity', 'Hybrid Search (BM25 + Vector)', 'Fine-Tuning', 'Random Sampling'] },
  { id: 'pm-07', clue: 'Prevent stale search fetch responses overwriting newer UI', answer: 'AbortController Cleanup', options: ['setTimeout', 'AbortController Cleanup', 'Global Redux', 'Array Index Key'] },
  { id: 'pm-08', clue: 'Keep E2E Playwright auth fast without UI login per test', answer: 'storageState Reuse', options: ['Hard Sleeps', 'storageState Reuse', 'Duplicate Specs', 'Manual Login'] },
  { id: 'pm-09', clue: 'Next warmer temperature index for every day', answer: 'Monotonic Stack', options: ['Monotonic Stack', 'Trie', 'Heap Sort', 'Floyd Cycle'] },
  { id: 'pm-10', clue: 'Track running median from an unbounded integer stream', answer: 'Two Heaps (Max + Min)', options: ['Two Heaps (Max + Min)', 'Prefix Sum', 'BFS Queue', 'Sliding Window'] },
  { id: 'pm-11', clue: 'Shortest weighted path with non-negative edge costs', answer: 'Dijkstra Algorithm', options: ['Bellman-Ford', 'Dijkstra Algorithm', 'Union-Find', 'Kadane'] },
  { id: 'pm-12', clue: 'Maximum sum contiguous subarray in one pass', answer: 'Kadane Algorithm', options: ['Kadane Algorithm', 'Backtracking', 'Topological Sort', 'Trie'] },
  { id: 'pm-13', clue: 'O(1) get/put cache evicting least recently used key', answer: 'HashMap + Doubly Linked List', options: ['Stack + Set', 'HashMap + Doubly Linked List', 'Binary Heap', 'Segment Tree'] },
  { id: 'pm-14', clue: 'Detect cycle in a linked list with O(1) memory', answer: 'Floyd Slow/Fast Pointers', options: ['HashMap Visited', 'Floyd Slow/Fast Pointers', 'Recursion', 'Monotonic Queue'] },
  { id: 'pm-15', clue: 'Prevent dual-write bugs between Postgres and Kafka', answer: 'Transactional Outbox', options: ['Write-Back Cache', 'Transactional Outbox', 'Fixed Retry Loop', 'Sticky Sessions'] },
  { id: 'pm-16', clue: 'Generate all subsets or permutations of small N', answer: 'Backtracking DFS', options: ['Binary Search', 'Backtracking DFS', 'Union-Find', 'Bucket Sort'] },
  { id: 'pm-17', clue: 'Prefix autocomplete lookup across millions of words', answer: 'Trie (Prefix Tree)', options: ['HashSet', 'Trie (Prefix Tree)', 'Linked List', 'Union-Find'] },
  { id: 'pm-18', clue: 'Safe retry of POST payment endpoint without double charge', answer: 'Idempotency-Key Header', options: ['GET Redirect', 'Idempotency-Key Header', 'Longer Timeout', 'Client Debounce'] },
  { id: 'pm-19', clue: 'Largest rectangle area across histogram bars', answer: 'Increasing Monotonic Stack', options: ['Two Pointers', 'Increasing Monotonic Stack', 'BFS', 'Quickselect'] },
  { id: 'pm-20', clue: 'Maximum element inside every sliding window of size k', answer: 'Monotonic Deque', options: ['Prefix Sum', 'Monotonic Deque', 'Union-Find', 'Binary Tree'] },
];

const ROUND_SIZE = 7;

export const PatternMatchGame = ({ email, onComplete }) => {
  const [roundState, setRoundState] = useState(() => {
    const { items, nextRecentIds } = pickNonRepeatingItems(LOCAL_POOL, ROUND_SIZE, []);
    return {
      items: items.map(shuffleOptions),
      recentIds: nextRecentIds,
      label: 'Local Shuffled',
    };
  });
  const [loadingAi, setLoadingAi] = useState(false);

  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [picked, setPicked] = useState('');
  const [done, setDone] = useState(false);

  const roundItems = roundState.items;
  const engineLabel = roundState.label;
  const current = roundItems[idx];

  const resetWithItems = (items, label, nextRecentIds = roundState.recentIds) => {
    setRoundState({
      items: items.map(shuffleOptions),
      recentIds: nextRecentIds,
      label,
    });
    setIdx(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setPicked('');
    setDone(false);
  };

  const restartLocal = () => {
    const { items, nextRecentIds } = pickNonRepeatingItems(
      LOCAL_POOL,
      ROUND_SIZE,
      roundState.recentIds
    );
    resetWithItems(items, 'Local Shuffled', nextRecentIds);
  };

  const startAiRound = async () => {
    if (!email) {
      restartLocal();
      return;
    }
    setLoadingAi(true);
    try {
      const res = await practiceApi.generateGameRound(email, 'pattern_match', {
        count: ROUND_SIZE,
        consentToAiProcessing: true,
      });
      if (res?.data?.isAiGenerated && res.data.items?.length >= 3) {
        resetWithItems(res.data.items, 'Fresh AI Round');
      } else {
        restartLocal();
      }
    } catch {
      restartLocal();
    } finally {
      setLoadingAi(false);
    }
  };

  const handlePick = (opt) => {
    if (picked || done || !current) return;
    setPicked(opt);
    const correct = opt === current.answer;
    const nextStreak = correct ? streak + 1 : 0;
    const nextBest = Math.max(bestStreak, nextStreak);
    const nextScore = correct ? score + 10 + streak * 2 : score;
    setStreak(nextStreak);
    setBestStreak(nextBest);
    setScore(nextScore);

    setTimeout(() => {
      if (idx + 1 >= roundItems.length) {
        setDone(true);
        onComplete?.({ score: nextScore, streak: nextBest });
      } else {
        setIdx((i) => i + 1);
        setPicked('');
      }
    }, 600);
  };

  if (done) {
    return (
      <div className="text-center space-y-4 py-4">
        <Sparkles className="w-10 h-10 text-amber-500 mx-auto" />
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Pattern Match Complete!</h3>
        <div className="flex justify-center gap-3">
          <Badge variant="success">Score: {score}</Badge>
          <Badge variant="purple">Best Streak: {bestStreak}</Badge>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="sm" onClick={restartLocal} icon={RotateCcw}>Play Again</Button>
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
          <span className="text-slate-600 dark:text-slate-400">
            Round {idx + 1} / {roundItems.length}
          </span>
          <Badge variant="neutral">{engineLabel}</Badge>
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
          <Badge variant="primary">Score: {score}</Badge>
          <Badge variant="warning">Streak: {streak}×</Badge>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-900 dark:text-white">
        {current.clue}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {current.options.map((opt) => {
          const isPicked = picked === opt;
          const isRight = opt === current.answer;
          let cls =
            'bg-white border-slate-300 text-slate-800 hover:border-indigo-500 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:border-indigo-500';
          if (picked) {
            if (isRight) {
              cls =
                'bg-emerald-50 border-emerald-500 text-emerald-800 dark:bg-emerald-500/20 dark:border-emerald-500 dark:text-emerald-200';
            } else if (isPicked) {
              cls =
                'bg-rose-50 border-rose-500 text-rose-800 dark:bg-rose-500/20 dark:border-rose-500 dark:text-rose-200';
            } else {
              cls =
                'bg-slate-50 border-slate-200 text-slate-400 dark:bg-slate-900/50 dark:border-slate-800 dark:text-slate-500';
            }
          }
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handlePick(opt)}
              className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${cls}`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
};
