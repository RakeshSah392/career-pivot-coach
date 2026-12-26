import React, { useState } from 'react';
import { Bug, RotateCcw, Sparkles } from 'lucide-react';
import { Button, Badge } from '../UI.jsx';
import { practiceApi } from '../../api/client.js';
import { pickNonRepeatingItems, shuffleOptions } from './shuffle.js';

const LOCAL_POOL = [
  {
    id: 'bh-01',
    title: 'Binary Search Loop Trap',
    code: `while (lo < hi) {\n  const mid = Math.floor((lo + hi) / 2);\n  if (nums[mid] < target) lo = mid;\n  else hi = mid;\n}`,
    answer: 'lo = mid can cause an infinite loop',
    options: [
      'lo = mid can cause an infinite loop',
      'hi = mid overflows RAM',
      'Math.floor should be Math.round',
      'No bug present',
    ],
  },
  {
    id: 'bh-02',
    title: 'Missing Ownership Check (Backend)',
    code: `app.delete('/api/orders/:id', auth, async (req, res) => {\n  await Order.findByIdAndDelete(req.params.id);\n  res.json({ ok: true });\n});`,
    answer: 'IDOR: any logged-in user can delete another user’s order',
    options: [
      'Express cannot parse DELETE params',
      'IDOR: any logged-in user can delete another user’s order',
      'res.json must be res.send',
      'auth middleware runs last',
    ],
  },
  {
    id: 'bh-03',
    title: 'SQL Index Killer',
    code: `SELECT * FROM users\nWHERE LOWER(email) = 'alex@example.com';`,
    answer: 'Function LOWER(email) disables standard B-Tree index',
    options: [
      'Single quotes break Postgres',
      'Function LOWER(email) disables standard B-Tree index',
      'SELECT * fails on lowercase strings',
      'WHERE must come after ORDER BY',
    ],
  },
  {
    id: 'bh-04',
    title: 'Flaky Playwright Spec',
    code: `await page.click('#submit');\nawait page.waitForTimeout(3000);\nexpect(await page.textContent('.toast')).toContain('Saved');`,
    answer: 'Hardcoded waitForTimeout causes slowness & CI flakiness',
    options: [
      'toContain is deprecated',
      'Hardcoded waitForTimeout causes slowness & CI flakiness',
      'click() cannot use CSS IDs',
      'expect must run before click()',
    ],
  },
  {
    id: 'bh-05',
    title: 'Kubernetes Probe Mixup',
    code: `livenessProbe:\n  httpGet: { path: /check-external-db, port: 8080 }`,
    answer: 'DB blip restarts healthy pods, worsening outage',
    options: [
      'DB blip restarts healthy pods, worsening outage',
      'Port 8080 is forbidden in K8s',
      'httpGet only supports POST',
      'No bug present',
    ],
  },
  {
    id: 'bh-06',
    title: 'React Stale Closure Interval',
    code: `useEffect(() => {\n  const id = setInterval(() => setCount(count + 1), 1000);\n  return () => clearInterval(id);\n}, []);`,
    answer: 'count stays stuck at 0; use functional setCount(c => c + 1)',
    options: [
      'clearInterval leaks memory',
      'count stays stuck at 0; use functional setCount(c => c + 1)',
      'setInterval cannot run inside useEffect',
      'useEffect must return a number',
    ],
  },
  {
    id: 'bh-07',
    title: 'Coin Change II Loop Order',
    code: `for (let a = 1; a <= amount; a++) {\n  for (const c of coins) {\n    if (a >= c) dp[a] += dp[a - c];\n  }\n}`,
    answer: 'Counts ordered permutations instead of unique combinations',
    options: [
      'dp[a] overflows JS floats',
      'Counts ordered permutations instead of unique combinations',
      'Outer loop must decrement',
      'if (a >= c) skips coin 0',
    ],
  },
  {
    id: 'bh-08',
    title: 'JWT Secret Storage',
    code: `const token = jwt.sign({ userId, passwordHash, role }, secret);`,
    answer: 'JWT payloads are base64url encoded, exposing passwordHash',
    options: [
      'jwt.sign only accepts strings',
      'JWT payloads are base64url encoded, exposing passwordHash',
      'role cannot be in a token',
      'secret must be passed first',
    ],
  },
  {
    id: 'bh-09',
    title: 'Unbounded LLM Agent Loop',
    code: `while (!done) {\n  const toolCall = await llm.nextAction(state);\n  state.push(await runTool(toolCall));\n}`,
    answer: 'Missing maxSteps/cost cap risks infinite loop & runaway bill',
    options: [
      'async/await cannot be inside while',
      'Missing maxSteps/cost cap risks infinite loop & runaway bill',
      'state.push freezes Node event loop',
      'No bug present',
    ],
  },
  {
    id: 'bh-10',
    title: 'SQL NOT IN With NULLs',
    code: `SELECT name FROM users\nWHERE id NOT IN (SELECT user_id FROM banned_users);`,
    answer: 'A single NULL in banned_users makes the entire query return 0 rows',
    options: [
      'NOT IN requires GROUP BY',
      'A single NULL in banned_users makes the entire query return 0 rows',
      'Subqueries cannot select single columns',
      'Missing LIMIT clause causes syntax error',
    ],
  },
  {
    id: 'bh-11',
    title: 'Dockerfile Cache Bust',
    code: `COPY . .\nRUN npm ci --omit=dev\nCMD ["node", "server.js"]`,
    answer: 'Any source edit busts npm ci layer cache; copy package*.json first',
    options: [
      'npm ci cannot run inside Docker',
      'Any source edit busts npm ci layer cache; copy package*.json first',
      'CMD must precede COPY',
      'server.js cannot run as node',
    ],
  },
  {
    id: 'bh-12',
    title: 'Array Sort Trap in JavaScript',
    code: `const nums = [10, 2, 30, 5];\nnums.sort();\n// Expecting [2, 5, 10, 30]`,
    answer: 'Default sort() compares strings lexicographically -> [10, 2, 30, 5]',
    options: [
      'sort() returns a new array without mutating',
      'Default sort() compares strings lexicographically -> [10, 2, 30, 5]',
      'const arrays cannot be sorted',
      'JS sorts descending by default',
    ],
  },
  {
    id: 'bh-13',
    title: 'React Infinite Effect Loop',
    code: `useEffect(() => {\n  fetchUser(filters);\n}, [{ role: 'admin', active: true }]);`,
    answer: 'Inline object creates a new reference every render, looping forever',
    options: [
      'useEffect ignores object deps',
      'Inline object creates a new reference every render, looping forever',
      'fetchUser must return JSX',
      'Booleans cannot sit inside deps',
    ],
  },
  {
    id: 'bh-14',
    title: 'Unit Test Calling Prod API',
    code: `test('creates invoice', async () => {\n  const res = await fetch('https://api.prod.app/invoices', { method: 'POST' });\n  expect(res.status).toBe(201);\n});`,
    answer: 'Unit tests must stay isolated and never mutate live production APIs',
    options: [
      'fetch is unavailable in tests',
      'Unit tests must stay isolated and never mutate live production APIs',
      'POST always returns 200',
      'No bug present',
    ],
  },
];

const ROUND_SIZE = 5;

export const BugHuntGame = ({ email, onComplete }) => {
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
      const res = await practiceApi.generateGameRound(email, 'bug_hunt', {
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
    const nextScore = correct ? score + 15 + streak * 3 : score;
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
    }, 750);
  };

  if (done) {
    return (
      <div className="text-center space-y-4 py-4">
        <Bug className="w-10 h-10 text-emerald-500 mx-auto" />
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Bug Hunt Cleared!</h3>
        <div className="flex justify-center gap-3">
          <Badge variant="success">Score: {score}</Badge>
          <Badge variant="purple">Best Streak: {bestStreak}</Badge>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="sm" onClick={restartLocal} icon={RotateCcw}>Hunt Again</Button>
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
            Bug {idx + 1} / {roundItems.length}: {current.title}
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
          <Badge variant="warning">{streak}×</Badge>
        </div>
      </div>

      <pre className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-emerald-200 font-mono whitespace-pre overflow-x-auto leading-relaxed">
        <code>{current.code}</code>
      </pre>

      <div className="space-y-2">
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
              className={`w-full p-2.5 rounded-xl border text-xs font-medium text-left transition-all cursor-pointer ${cls}`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
};
