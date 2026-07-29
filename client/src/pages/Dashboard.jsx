import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const stats = [
    { label: 'Games Played', value: user?.gamesPlayed || 42, icon: '🎮', color: 'from-blue-500 to-cyan-500' },
    { label: 'Wins', value: user?.wins || 28, icon: '🏆', color: 'from-yellow-500 to-orange-500' },
    { label: 'Rating', value: user?.rating || 1450, icon: '⭐', color: 'from-purple-500 to-pink-500' },
    { label: 'Win Rate', value: `${Math.round(((user?.wins || 28) / (user?.gamesPlayed || 42)) * 100)}%`, icon: '📈', color: 'from-green-500 to-emerald-500' },
  ];

  const quickActions = [
    { label: 'Local Play', desc: 'Play on same device', icon: '🎲', path: '/local', color: 'bg-gradient-to-br from-red-500/20 to-orange-500/20 border-red-500/30' },
    { label: 'Virtual Play', desc: 'Play with video chat', icon: '📹', path: '/virtual', color: 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30' },
    { label: 'Join Room', desc: 'Join existing game', icon: '🚪', path: '/rooms', color: 'bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30' },
    { label: 'Create Room', desc: 'Host a new game', icon: '➕', path: '/rooms', color: 'bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30' },
  ];

  const recentGames = [
    { id: 1, players: 4, winner: 'You', mode: 'Virtual', time: '2 hours ago' },
    { id: 2, players: 3, winner: 'ludo_master', mode: 'Local', time: '5 hours ago' },
    { id: 3, players: 4, winner: 'You', mode: 'Virtual', time: 'Yesterday' },
    { id: 4, players: 2, winner: 'dice_roller', mode: 'Local', time: 'Yesterday' },
  ];

  const onlinePlayers = [
    { name: 'ludo_master', avatar: '👑', status: 'In Game' },
    { name: 'dice_roller', avatar: '🎲', status: 'Online' },
    { name: 'board_king', avatar: '♟️', status: 'Online' },
    { name: 'player_one', avatar: '🎮', status: 'Away' },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Section */}
      <div className="glass-panel p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <h1 className="text-2xl font-bold text-white mb-2">
            Welcome back, <span className="text-gradient">{user?.username || 'Player'}</span>! 👋
          </h1>
          <p className="text-white/60">Ready for a new game of Ludu?</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="glass-card hover:scale-105 transition-transform duration-300">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-2xl mb-3`}>
              {stat.icon}
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-white/50">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, i) => (
            <button
              key={i}
              onClick={() => navigate(action.path)}
              className={`glass-card border ${action.color} hover:scale-105 transition-all duration-300 text-left`}
            >
              <div className="text-3xl mb-3">{action.icon}</div>
              <h3 className="font-semibold text-white">{action.label}</h3>
              <p className="text-sm text-white/50">{action.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Games */}
        <div className="glass-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Recent Games</h2>
            <button onClick={() => navigate('/history')} className="text-sm text-indigo-400 hover:text-indigo-300">
              View All →
            </button>
          </div>
          <div className="space-y-3">
            {recentGames.map((game) => (
              <div key={game.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500/30 to-purple-500/30 rounded-lg flex items-center justify-center">
                    {game.mode === 'Virtual' ? '📹' : '🎲'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{game.players} Players</p>
                    <p className="text-xs text-white/50">{game.mode} • {game.time}</p>
                  </div>
                </div>
                <span className={`text-sm font-medium ${game.winner === 'You' ? 'text-green-400' : 'text-white/50'}`}>
                  {game.winner === 'You' ? '🏆 Won' : game.winner}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Online Players */}
        <div className="glass-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Online Players</h2>
            <span className="text-sm text-green-400 flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              4 Online
            </span>
          </div>
          <div className="space-y-3">
            {onlinePlayers.map((player, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500/30 to-purple-500/30 rounded-full flex items-center justify-center text-lg">
                    {player.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{player.name}</p>
                    <p className="text-xs text-white/50">{player.status}</p>
                  </div>
                </div>
                <div className={`w-3 h-3 rounded-full ${
                  player.status === 'Online' ? 'bg-green-500' :
                  player.status === 'In Game' ? 'bg-yellow-500' : 'bg-gray-500'
                }`}></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
