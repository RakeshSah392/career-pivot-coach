import React from 'react';
import { X, Gamepad2 } from 'lucide-react';
import { GAME_META } from './gameMeta.js';

export const GameModal = ({ isOpen, gameId = 'pattern_match', email = '', onClose, onComplete }) => {
  if (!isOpen) return null;
  const meta = GAME_META[gameId] || GAME_META.pattern_match;
  const GameComponent = meta.Component;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080808]/72 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-2xl rounded-2xl liquid-surface liquid-border shadow-2xl overflow-hidden animate-scale-in">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-900/8 dark:border-white/[0.1]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl liquid-gradient-btn flex items-center justify-center text-white">
              <Gamepad2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#080808] dark:text-white">{meta.title}</h3>
              <p className="text-[11px] text-slate-600 dark:text-[#b4b7c7]">{meta.subtitle}</p>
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
