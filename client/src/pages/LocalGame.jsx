import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import GameBoard from '../components/GameBoard';
import Dice from '../components/Dice';
import PlayerPanel from '../components/PlayerPanel';
import Chat from '../components/Chat';

export default function LocalGame() {
  const { gameState, initializeGame, resetGame } = useGame();
  const [showSetup, setShowSetup] = useState(true);
  const [playerCount, setPlayerCount] = useState(4);

  const startGame = () => {
    const players = [];
    const colors = ['red', 'green', 'yellow', 'blue'];
    for (let i = 0; i < playerCount; i++) {
      players.push({
        id: `player-${i}`,
        username: `Player ${i + 1}`,
        color: colors[i],
        avatar: ['🎮', '👑', '🎲', '♟️'][i]
      });
    }
    initializeGame(players);
    setShowSetup(false);
  };

  if (showSetup || !gameState.gameStarted) {
    return (
      <div className="p-4 sm:p-6 flex items-center justify-center min-h-full">
        <div className="glass-panel p-6 sm:p-8 max-w-md w-full">
          <div className="text-center mb-6 sm:mb-8">
            <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl">
              🎲
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white mb-2">Local Game</h1>
            <p className="text-sm sm:text-base text-white/60">Play with friends on the same device</p>
          </div>

          <div className="space-y-4 sm:space-y-6">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2 sm:mb-3">Number of Players</label>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {[2, 3, 4].map(num => (
                  <button
                    key={num}
                    onClick={() => setPlayerCount(num)}
                    className={`py-2 sm:py-3 rounded-xl font-semibold transition-all text-sm sm:text-base ${
                      playerCount === num
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                  >
                    {num} Players
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-card">
              <h3 className="font-medium text-white mb-2 sm:mb-3 text-sm sm:text-base">Game Rules</h3>
              <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-white/60">
                <li className="flex items-start gap-2">
                  <span className="text-green-400">✓</span>
                  Roll 6 to move a piece out of home
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-400">✓</span>
                  Roll 6 again for an extra turn
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-400">✓</span>
                  Capture opponents by landing on them
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-400">✓</span>
                  Safe squares cannot be captured
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-400">✓</span>
                  First to get all 4 pieces home wins!
                </li>
              </ul>
            </div>

            <button onClick={startGame} className="btn-primary w-full text-base sm:text-lg">
              Start Game 🎮
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState.gameOver) {
    return (
      <div className="p-4 sm:p-6 flex items-center justify-center min-h-full">
        <div className="glass-panel p-6 sm:p-8 max-w-md w-full text-center">
          <div className="text-5xl sm:text-6xl mb-4">🏆</div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Game Over!</h1>
          <p className="text-lg sm:text-xl text-gradient font-semibold mb-6">
            {gameState.winner?.charAt(0).toUpperCase() + gameState.winner?.slice(1)} Player Wins!
          </p>
          <div className="flex gap-3">
            <button onClick={() => setShowSetup(true)} className="btn-secondary flex-1 text-sm sm:text-base">
              New Game
            </button>
            <button onClick={resetGame} className="btn-primary flex-1 text-sm sm:text-base">
              Play Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 h-full flex flex-col">
      {/* Game Header */}
      <div className="flex items-center justify-between mb-2 sm:mb-4 flex-shrink-0">
        <h1 className="text-lg sm:text-xl font-bold text-white">Local Game</h1>
        <div className="flex gap-2">
          <button onClick={resetGame} className="btn-secondary text-xs sm:text-sm py-1.5 sm:py-2 px-2 sm:px-4">
            Restart
          </button>
          <button onClick={() => setShowSetup(true)} className="btn-danger text-xs sm:text-sm py-1.5 sm:py-2 px-2 sm:px-4">
            End
          </button>
        </div>
      </div>

      {/* Game Layout - Responsive */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-2 sm:gap-4 min-h-0">
        {/* Left Panel - Players (Horizontal on mobile) */}
        <div className="lg:col-span-1 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto order-2 lg:order-1">
          {gameState.players.map((player) => (
            <div key={player.id} className="min-w-[140px] sm:min-w-[160px] lg:min-w-0">
              <PlayerPanel
                player={player}
                isActive={player.color === gameState.currentPlayer}
              />
            </div>
          ))}
        </div>

        {/* Center - Game Board */}
        <div className="lg:col-span-2 flex flex-col items-center justify-center order-1 lg:order-2">
          <GameBoard />
          <div className="mt-2 sm:mt-4">
            <Dice />
          </div>
        </div>

        {/* Right Panel - Chat & Info */}
        <div className="lg:col-span-1 space-y-2 sm:space-y-4 order-3">
          <Chat />
          
          {/* Game Info */}
          <div className="glass-card p-3 sm:p-4">
            <h3 className="font-semibold text-white mb-2 sm:mb-3 text-sm sm:text-base">Game Info</h3>
            <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-white/50">Moves</span>
                <span className="text-white">{gameState.moveHistory.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Mode</span>
                <span className="text-white">Local</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
