import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function History() {
  const { user } = useAuth();
  const [filter, setFilter] = useState('all');

  const gameHistory = [
    { id: 1, date: '2024-01-15', mode: 'Virtual', players: 4, winner: 'You', position: 1, duration: '25 min', rating: '+25' },
    { id: 2, date: '2024-01-14', mode: 'Local', players: 3, winner: 'ludo_master', position: 2, duration: '18 min', rating: '-12' },
    { id: 3, date: '2024-01-14', mode: 'Virtual', players: 4, winner: 'You', position: 1, duration: '32 min', rating: '+25' },
    { id: 4, date: '2024-01-13', mode: 'Local', players: 2, winner: 'dice_roller', position: 2, duration: '15 min', rating: '-10' },
    { id: 5, date: '2024-01-13', mode: 'Virtual', players: 4, winner: 'You', position: 1, duration: '28 min', rating: '+25' },
    { id: 6, date: '2024-01-12', mode: 'Virtual', players: 3, winner: 'board_king', position: 3, duration: '22 min', rating: '-15' },
    { id: 7, date: '2024-01-12', mode: 'Local', players: 4, winner: 'You', position: 1, duration: '35 min', rating: '+25' },
    { id: 8, date: '2024-01-11', mode: 'Virtual', players: 2, winner: 'You', position: 1, duration: '12 min', rating: '+25' },
  ];

  const filteredHistory = filter === 'all' ? gameHistory :
    filter === 'wins' ? gameHistory.filter(g => g.winner === 'You') :
    filter === 'losses' ? gameHistory.filter(g => g.winner !== 'You') :
    gameHistory.filter(g => g.mode.toLowerCase() === filter);

  const stats = {
    total: gameHistory.length,
    wins: gameHistory.filter(g => g.winner === 'You').length,
    winRate: Math.round((gameHistory.filter(g => g.winner === 'You').length / gameHistory.length) * 100),
    avgDuration: Math.round(gameHistory.reduce((acc, g) => acc + parseInt(g.duration), 0) / gameHistory.length)
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Game History</h1>
        <p className="text-white/60">Track your past games and performance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-2xl">🎮</div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
              <p className="text-sm text-white/50">Total Games</p>
            </div>
          </div>
        </div>
        <div className="glass-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center text-2xl">🏆</div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.wins}</p>
              <p className="text-sm text-white/50">Wins</p>
            </div>
          </div>
        </div>
        <div className="glass-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center text-2xl">📊</div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.winRate}%</p>
              <p className="text-sm text-white/50">Win Rate</p>
            </div>
          </div>
        </div>
        <div className="glass-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center text-2xl">⏱️</div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.avgDuration}m</p>
              <p className="text-sm text-white/50">Avg Duration</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'wins', 'losses', 'virtual', 'local'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === f
                ? 'bg-indigo-600 text-white'
                : 'bg-white/10 text-white/70 hover:bg-white/20'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* History List */}
      <div className="space-y-3">
        {filteredHistory.map((game) => (
          <div key={game.id} className="glass-card flex items-center justify-between hover:border-indigo-500/30 transition-all">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                game.winner === 'You' ? 'bg-green-500/20' : 'bg-red-500/20'
              }`}>
                {game.winner === 'You' ? '🏆' : '😔'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-white">
                    {game.winner === 'You' ? 'Victory' : `Placed #${game.position}`}
                  </p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    game.mode === 'Virtual' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                  }`}>
                    {game.mode}
                  </span>
                </div>
                <p className="text-sm text-white/50">
                  {game.players} Players • {game.duration} • {game.date}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className={`font-semibold ${game.rating.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                {game.rating} SR
              </p>
              <p className="text-xs text-white/50">Rating</p>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredHistory.length === 0 && (
        <div className="glass-card text-center py-12">
          <div className="text-4xl mb-4">📭</div>
          <h3 className="text-lg font-semibold text-white mb-2">No Games Found</h3>
          <p className="text-white/50">Try changing your filter or play some games!</p>
        </div>
      )}
    </div>
  );
}
