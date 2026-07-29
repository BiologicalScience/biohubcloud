import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';
import GameBoard from '../components/GameBoard';
import Dice from '../components/Dice';
import PlayerPanel from '../components/PlayerPanel';
import Chat from '../components/Chat';
import VideoConference from '../components/VideoConference';

export default function GameRoom() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { gameState, initializeGame, resetGame } = useGame();
  const [showVideo, setShowVideo] = useState(true);

  useEffect(() => {
    // Initialize game with demo players
    const players = [
      { id: '1', username: user?.username || 'You', color: 'red', avatar: user?.avatar || '🎮' },
      { id: '2', username: 'ludo_master', color: 'green', avatar: '👑' },
      { id: '3', username: 'dice_roller', color: 'yellow', avatar: '🎲' },
      { id: '4', username: 'board_king', color: 'blue', avatar: '♟️' },
    ];
    initializeGame(players);
  }, [roomId]);

  if (gameState.gameOver) {
    return (
      <div className="p-6 flex items-center justify-center min-h-full">
        <div className="glass-panel p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">🏆</div>
          <h1 className="text-3xl font-bold text-white mb-2">Game Over!</h1>
          <p className="text-xl text-gradient font-semibold mb-6">
            {gameState.winner?.charAt(0).toUpperCase() + gameState.winner?.slice(1)} Player Wins!
          </p>
          <div className="flex gap-3">
            <button onClick={() => navigate('/rooms')} className="btn-secondary flex-1">
              Back to Rooms
            </button>
            <button onClick={() => initializeGame(gameState.players)} className="btn-primary flex-1">
              Play Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 h-full flex flex-col">
      {/* Game Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/rooms')}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            ← Back
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">Room: {roomId}</h1>
            <p className="text-sm text-white/50">Virtual Game in Progress</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowVideo(!showVideo)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              showVideo ? 'bg-indigo-600 text-white' : 'bg-white/10 text-white/70'
            }`}
          >
            📹 {showVideo ? 'Hide' : 'Show'} Video
          </button>
          <button onClick={resetGame} className="btn-danger text-sm py-2 px-4">
            Leave Game
          </button>
        </div>
      </div>

      {/* Game Layout */}
      <div className="flex-1 grid lg:grid-cols-4 gap-4 min-h-0">
        {/* Left Panel - Players */}
        <div className="lg:col-span-1 space-y-3 overflow-y-auto">
          {gameState.players.map((player) => (
            <PlayerPanel
              key={player.id}
              player={player}
              isActive={player.color === gameState.currentPlayer}
            />
          ))}
        </div>

        {/* Center - Game Board */}
        <div className="lg:col-span-2 flex flex-col items-center justify-center">
          <GameBoard />
          <div className="mt-4">
            <Dice />
          </div>
        </div>

        {/* Right Panel - Video & Chat */}
        <div className="lg:col-span-1 space-y-4 flex flex-col min-h-0">
          {showVideo && (
            <div className="flex-1 min-h-[200px]">
              <VideoConference
                roomId={roomId}
                username={user?.username}
                onClose={() => setShowVideo(false)}
              />
            </div>
          )}
          <Chat />
        </div>
      </div>
    </div>
  );
}
