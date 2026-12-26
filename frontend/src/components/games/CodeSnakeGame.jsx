import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Trophy,
} from 'lucide-react';
import { Button, Badge } from '../UI.jsx';

const GRID_SIZE = 16;
const INITIAL_SNAKE = [
  { x: 8, y: 8 },
  { x: 7, y: 8 },
  { x: 6, y: 8 },
];

const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

const CODE_TOKENS = ['{ }', '</>', '=>', '()', '[]', '&&'];

const randomFood = (occupied) => {
  const taken = new Set(occupied.map((s) => `${s.x},${s.y}`));
  const open = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!taken.has(`${x},${y}`)) open.push({ x, y });
    }
  }
  if (open.length === 0) return { x: 0, y: 0, token: CODE_TOKENS[0] };
  const cell = open[Math.floor(Math.random() * open.length)];
  const token = CODE_TOKENS[Math.floor(Math.random() * CODE_TOKENS.length)];
  return { ...cell, token };
};

const isOpposite = (a, b) => a.x === -b.x && a.y === -b.y;

/**
 * Code Snake — lightweight, 100% offline arcade break game.
 * Supports keyboard arrows/WASD and responsive mobile on-screen D-pad controls.
 */
export const CodeSnakeGame = ({ onComplete }) => {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState(() => randomFood(INITIAL_SNAKE));
  const [status, setStatus] = useState('idle'); // idle | running | paused | gameover
  const [score, setScore] = useState(0);
  const [tokensEaten, setTokensEaten] = useState(0);
  const [bestRun, setBestRun] = useState(0);

  const dirRef = useRef(DIRECTIONS.RIGHT);
  const nextDirRef = useRef(DIRECTIONS.RIGHT);
  const foodRef = useRef(food);
  const scoreRef = useRef(0);
  const tokensRef = useRef(0);
  const reportedRef = useRef(false);

  useEffect(() => {
    foodRef.current = food;
  }, [food]);

  const queueDirection = useCallback((dir) => {
    if (!isOpposite(dir, dirRef.current)) {
      nextDirRef.current = dir;
    }
    setStatus((prev) => (prev === 'idle' ? 'running' : prev));
  }, []);

  const resetGame = useCallback(() => {
    dirRef.current = DIRECTIONS.RIGHT;
    nextDirRef.current = DIRECTIONS.RIGHT;
    scoreRef.current = 0;
    tokensRef.current = 0;
    reportedRef.current = false;
    const nextFood = randomFood(INITIAL_SNAKE);
    setSnake(INITIAL_SNAKE);
    setFood(nextFood);
    foodRef.current = nextFood;
    setScore(0);
    setTokensEaten(0);
    setStatus('running');
  }, []);

  // Keyboard arrow + WASD controls with scroll prevention
  useEffect(() => {
    const onKeyDown = (e) => {
      const key = e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) {
        e.preventDefault();
      }
      if (key === 'ArrowUp' || key === 'w' || key === 'W') queueDirection(DIRECTIONS.UP);
      else if (key === 'ArrowDown' || key === 's' || key === 'S') queueDirection(DIRECTIONS.DOWN);
      else if (key === 'ArrowLeft' || key === 'a' || key === 'A') queueDirection(DIRECTIONS.LEFT);
      else if (key === 'ArrowRight' || key === 'd' || key === 'D') queueDirection(DIRECTIONS.RIGHT);
      else if (key === ' ') {
        setStatus((prev) =>
          prev === 'running' ? 'paused' : prev === 'paused' ? 'running' : prev
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [queueDirection]);

  // Smooth arcade loop with gentle speed ramp as score increases
  useEffect(() => {
    if (status !== 'running') return undefined;

    const tickMs = Math.max(85, 165 - Math.floor(tokensEaten / 3) * 10);
    const id = setInterval(() => {
      setSnake((prevSnake) => {
        const nextDir = nextDirRef.current;
        dirRef.current = nextDir;

        const head = prevSnake[0];
        const nextHead = { x: head.x + nextDir.x, y: head.y + nextDir.y };

        const hitWall =
          nextHead.x < 0 ||
          nextHead.y < 0 ||
          nextHead.x >= GRID_SIZE ||
          nextHead.y >= GRID_SIZE;
        const hitSelf = prevSnake.some(
          (seg) => seg.x === nextHead.x && seg.y === nextHead.y
        );

        if (hitWall || hitSelf) {
          setStatus('gameover');
          setBestRun((b) => Math.max(b, scoreRef.current));
          if (!reportedRef.current) {
            reportedRef.current = true;
            onComplete?.({ score: scoreRef.current, streak: tokensRef.current });
          }
          return prevSnake;
        }

        const ateFood =
          nextHead.x === foodRef.current.x && nextHead.y === foodRef.current.y;
        const grown = [nextHead, ...prevSnake];
        if (!ateFood) {
          grown.pop();
          return grown;
        }

        const nextTokens = tokensRef.current + 1;
        const nextScore = scoreRef.current + 10 + Math.min(20, nextTokens);
        tokensRef.current = nextTokens;
        scoreRef.current = nextScore;
        setTokensEaten(nextTokens);
        setScore(nextScore);

        const nextFood = randomFood(grown);
        foodRef.current = nextFood;
        setFood(nextFood);
        return grown;
      });
    }, tickMs);

    return () => clearInterval(id);
  }, [status, tokensEaten, onComplete]);

  const bodySet = new Set(snake.slice(1).map((s) => `${s.x},${s.y}`));
  const head = snake[0];

  return (
    <div className="space-y-4">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <Badge variant="primary">Score: {score}</Badge>
          <Badge variant="success">Tokens: {tokensEaten}</Badge>
          {bestRun > 0 && (
            <Badge variant="warning">
              <Trophy className="w-3 h-3 inline mr-1" /> Best: {bestRun}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {status === 'running' ? (
            <Button size="sm" variant="outline" icon={Pause} onClick={() => setStatus('paused')}>
              Pause
            </Button>
          ) : status === 'paused' ? (
            <Button size="sm" variant="primary" icon={Play} onClick={() => setStatus('running')}>
              Resume
            </Button>
          ) : null}
          <Button size="sm" variant="secondary" icon={RotateCcw} onClick={resetGame}>
            {status === 'idle' ? 'Start' : 'Restart'}
          </Button>
        </div>
      </div>

      {/* 16x16 Game Board */}
      <div className="relative mx-auto w-full max-w-[320px] aspect-square rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 overflow-hidden shadow-inner">
        <div
          className="grid w-full h-full"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
          }}
          role="img"
          aria-label={`Code Snake board, score ${score}`}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, idx) => {
            const x = idx % GRID_SIZE;
            const y = Math.floor(idx / GRID_SIZE);
            const isHead = head.x === x && head.y === y;
            const isBody = bodySet.has(`${x},${y}`);
            const isFood = food.x === x && food.y === y;

            return (
              <div
                key={idx}
                className="flex items-center justify-center border-[0.5px] border-slate-200/70 dark:border-slate-900"
              >
                {isHead ? (
                  <div className="w-[88%] h-[88%] rounded-[4px] bg-indigo-600 dark:bg-indigo-400 shadow-sm" />
                ) : isBody ? (
                  <div className="w-[82%] h-[82%] rounded-[3px] bg-emerald-500 dark:bg-emerald-400/90" />
                ) : isFood ? (
                  <span className="text-[9px] font-mono font-extrabold leading-none text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-500/20 rounded px-0.5 py-0.5">
                    {food.token}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>

        {status !== 'running' && (
          <div className="absolute inset-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-4 gap-3">
            {status === 'gameover' ? (
              <>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">Game Over!</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Collected <strong>{tokensEaten}</strong> code token(s) · Final Score{' '}
                  <strong>{score}</strong>
                </p>
                <Button size="sm" icon={RotateCcw} onClick={resetGame}>
                  Play Again
                </Button>
              </>
            ) : status === 'paused' ? (
              <>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">Paused</h4>
                <Button size="sm" icon={Play} onClick={() => setStatus('running')}>
                  Resume
                </Button>
              </>
            ) : (
              <>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">Code Snake</h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 max-w-[220px]">
                  Collect code tokens with Arrow Keys, WASD, or the mobile D-pad below.
                </p>
                <Button size="sm" icon={Play} onClick={resetGame}>
                  Start Run
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Mobile / Touch D-Pad Controls */}
      <div className="flex flex-col items-center gap-1.5 select-none">
        <button
          type="button"
          onClick={() => queueDirection(DIRECTIONS.UP)}
          aria-label="Move Up"
          className="w-12 h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-500 flex items-center justify-center active:scale-95 cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => queueDirection(DIRECTIONS.LEFT)}
            aria-label="Move Left"
            className="w-12 h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-500 flex items-center justify-center active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => queueDirection(DIRECTIONS.DOWN)}
            aria-label="Move Down"
            className="w-12 h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-500 flex items-center justify-center active:scale-95 cursor-pointer"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => queueDirection(DIRECTIONS.RIGHT)}
            aria-label="Move Right"
            className="w-12 h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-500 flex items-center justify-center active:scale-95 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <span className="text-[10px] text-slate-500 dark:text-slate-400">
          Arrow Keys / WASD · Space to Pause · 100% Offline
        </span>
      </div>
    </div>
  );
};
