import React from 'react';
import { X, Gamepad2 } from 'lucide-react';
import { GAME_META } from './gameMeta.js';

export const GameModal = ({ isOpen, gameId = 'pattern_match', email = '', onClose, onComplete }) => {
  if (!isOpen) return null;
  const meta = GAME_META[gameId] || GAME_META.pattern_match;
  const GameComponent = meta.Component;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Gamepad2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{meta.title}</h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">{meta.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
            aria-label="Close game"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 max-h-[82vh] overflow-y-auto">
          <GameComponent email={email} onComplete={(res) => onComplete?.(gameId, res)} />
        </div>
      </div>
    </div>
  );
};
