import React from 'react';
import { useGame } from '../context/GameContext';

export default function PlayerPanel({ player, isActive }) {
  const { gameState } = useGame();
  const { pieces } = gameState;
  const playerPieces = pieces[player.color] || [];
  
  const homeCount = playerPieces.filter(p => p.state === 'home').length;
  const boardCount = playerPieces.filter(p => p.state === 'board').length;
  const finishedCount = playerPieces.filter(p => p.state === 'finished').length;
  const progress = ((4 - homeCount) / 4) * 100;

  const colorClasses = {
    red: { bg: 'bg-red-500/20', border: 'border-red-500/50', text: 'text-red-400', piece: 'bg-red-500' },
    green: { bg: 'bg-green-500/20', border: 'border-green-500/50', text: 'text-green-400', piece: 'bg-green-500' },
    yellow: { bg: 'bg-yellow-500/20', border: 'border-yellow-500/50', text: 'text-yellow-400', piece: 'bg-yellow-400' },
    blue: { bg: 'bg-blue-500/20', border: 'border-blue-500/50', text: 'text-blue-400', piece: 'bg-blue-500' },
  };

  const colors = colorClasses[player.color] || colorClasses.red;

  return (
    <div className={`glass-card ${colors.bg} ${colors.border} border transition-all duration-300 ${
      isActive ? 'ring-2 ring-white/50 scale-[1.02]' : ''
    }`}>
      <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full ${colors.piece} flex items-center justify-center text-base sm:text-lg shadow-lg flex-shrink-0`}>
          {player.avatar || '🎮'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-white text-xs sm:text-sm truncate">{player.username || `${player.color} Player`}</p>
          <p className="text-[10px] sm:text-xs text-white/50">{player.rating || 1200} ⭐</p>
        </div>
        {isActive && (
          <div className="w-2 h-2 sm:w-3 sm:h-3 bg-green-500 rounded-full animate-pulse flex-shrink-0"></div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="mb-2 sm:mb-3">
        <div className="flex justify-between text-[10px] sm:text-xs text-white/50 mb-1">
          <span>Progress</span>
          <span>{finishedCount}/4 home</span>
        </div>
        <div className="h-1.5 sm:h-2 bg-black/30 rounded-full overflow-hidden">
          <div
            className={`h-full ${colors.piece} transition-all duration-500`}
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Piece Status */}
      <div className="flex gap-1.5 sm:gap-2">
        <div className="flex-1 text-center p-1.5 sm:p-2 bg-black/20 rounded-lg">
          <p className="text-sm sm:text-lg font-bold text-white">{homeCount}</p>
          <p className="text-[10px] sm:text-xs text-white/50">Home</p>
        </div>
        <div className="flex-1 text-center p-1.5 sm:p-2 bg-black/20 rounded-lg">
          <p className="text-sm sm:text-lg font-bold text-white">{boardCount}</p>
          <p className="text-[10px] sm:text-xs text-white/50">Board</p>
        </div>
        <div className="flex-1 text-center p-1.5 sm:p-2 bg-black/20 rounded-lg">
          <p className="text-sm sm:text-lg font-bold text-white">{finishedCount}</p>
          <p className="text-[10px] sm:text-xs text-white/50">Done</p>
        </div>
      </div>
    </div>
  );
}
