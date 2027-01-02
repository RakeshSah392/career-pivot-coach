import React, { useState, useEffect, useCallback } from 'react';
import { Gamepad2, Trophy, Flame, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { practiceApi } from '../api/client.js';
import { enqueueMutation } from '../offline/syncQueue.js';
import { Card, Button, Badge } from '../components/UI.jsx';
import { GameModal } from '../components/games/GameModal.jsx';
import { GAME_META } from '../components/games/gameMeta.js';

const LOCAL_GAMES_KEY = 'cpc_game_stats_v1';

const readLocalGames = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_GAMES_KEY) || '{}');
  } catch {
    return {};
  }
};

const writeLocalGames = (map) => {
  try {
    localStorage.setItem(LOCAL_GAMES_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
};

export const GamesPage = () => {
  const { email } = useAuth();
  const [statsMap, setStatsMap] = useState(() => readLocalGames());
  const [activeGame, setActiveGame] = useState(null);

  const loadStats = useCallback(async () => {
    if (!email) return;
    try {
      const res = await practiceApi.getGames(email);
      if (res?.data?.games) {
        const merged = { ...readLocalGames() };
        for (const g of res.data.games) {
          merged[g.gameId] = g;
        }
        setStatsMap(merged);
        writeLocalGames(merged);
      }
    } catch {
      // Offline fallback already loaded
    }
  }, [email]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleComplete = async (gameId, { score, streak }) => {
    const prev = statsMap[gameId] || { gameId, highScore: 0, bestStreak: 0, plays: 0 };
    const updated = {
      gameId,
      highScore: Math.max(prev.highScore || 0, score),
      bestStreak: Math.max(prev.bestStreak || 0, streak),
      plays: (prev.plays || 0) + 1,
      lastScore: score,
    };
    const nextMap = { ...statsMap, [gameId]: updated };
    setStatsMap(nextMap);
    writeLocalGames(nextMap);

    if (email) {
      try {
        await practiceApi.saveGameScore(email, gameId, { score, streak });
      } catch {
        await enqueueMutation({
          type: 'game_score',
          email,
          payload: { gameId, data: { score, streak } },
        });
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-6 space-y-6 animate-fade-in-up">
      <div className="pb-4 border-b border-slate-200/75 dark:border-white/[0.08]">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Gamepad2 className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <span className="liquid-gradient-text">Brain-Break</span> Mini-Games
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Non-repeating shuffled recall quizzes, optional Fresh AI Rounds, and the offline Code Snake arcade break.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Object.entries(GAME_META).map(([id, meta]) => {
          const stat = statsMap[id] || { highScore: 0, bestStreak: 0, plays: 0 };
          return (
            <Card key={id} hover className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">{meta.title}</h2>
                  {id === 'code_snake' && <Badge variant="purple">Arcade</Badge>}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{meta.subtitle}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge variant="success">
                    <Trophy className="w-3 h-3 inline mr-1" /> High: {stat.highScore}
                  </Badge>
                  <Badge variant="warning">
                    <Flame className="w-3 h-3 inline mr-1" /> Streak: {stat.bestStreak}
                  </Badge>
                  <Badge variant="neutral">Plays: {stat.plays}</Badge>
                </div>
              </div>
              <Button size="sm" icon={Play} onClick={() => setActiveGame(id)}>
                Play {meta.title}
              </Button>
            </Card>
          );
        })}
      </div>

      <GameModal
        isOpen={Boolean(activeGame)}
        gameId={activeGame || 'pattern_match'}
        email={email}
        onClose={() => setActiveGame(null)}
        onComplete={handleComplete}
      />
    </div>
  );
};
