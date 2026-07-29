import React from 'react';
import { useGame } from '../context/GameContext';

const DiceFace = ({ value, isRolling }) => {
  const dotPositions = {
    1: [[50, 50]],
    2: [[25, 25], [75, 75]],
    3: [[25, 25], [50, 50], [75, 75]],
    4: [[25, 25], [75, 25], [25, 75], [75, 75]],
    5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
    6: [[25, 25], [75, 25], [25, 50], [75, 50], [25, 75], [75, 75]],
  };

  const dots = dotPositions[value] || [];

  return (
    <div className={`relative w-full h-full ${isRolling ? 'animate-dice-roll' : ''}`}>
      {dots.map(([x, y], i) => (
        <div
          key={i}
          className="absolute w-2 h-2 sm:w-2.5 sm:h-2.5 md:w-3 md:h-3 bg-gray-800 rounded-full"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            transform: 'translate(-50%, -50%)'
          }}
        />
      ))}
    </div>
  );
};

export default function Dice({ onRoll }) {
  const { gameState, rollDice } = useGame();
  const { diceValue, isRolling, currentPlayer, gameStarted, gameOver } = gameState;

  const handleRoll = () => {
    if (!isRolling && gameStarted && !gameOver) {
      rollDice();
      if (onRoll) onRoll();
    }
  };

  const playerColors = {
    red: 'from-red-500 to-red-600',
    green: 'from-green-500 to-green-600',
    yellow: 'from-yellow-400 to-yellow-500',
    blue: 'from-blue-500 to-blue-600'
  };

  return (
    <div className="flex flex-col items-center gap-2 sm:gap-3">
      <div
        onClick={handleRoll}
        className={`dice-container bg-gradient-to-br ${playerColors[currentPlayer]} ${
          isRolling ? 'cursor-wait' : 'cursor-pointer hover:scale-110'
        } ${!gameStarted || gameOver ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {diceValue ? (
          <DiceFace value={diceValue} isRolling={isRolling} />
        ) : (
          <span className="text-xl sm:text-2xl md:text-3xl text-white/80">🎲</span>
        )}
      </div>
      
      <div className="text-center">
        <p className="text-xs sm:text-sm text-white/60">
          {isRolling ? 'Rolling...' : gameOver ? 'Game Over' : `${currentPlayer?.charAt(0).toUpperCase() + currentPlayer?.slice(1)}'s Turn`}
        </p>
        {diceValue && !isRolling && (
          <p className="text-base sm:text-lg font-bold text-white mt-1">Rolled: {diceValue}</p>
        )}
      </div>
    </div>
  );
}
