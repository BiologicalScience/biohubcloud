import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    username: user?.username || '',
    email: user?.email || '',
    bio: user?.bio || ''
  });

  const handleSave = () => {
    updateUser(editForm);
    setIsEditing(false);
  };

  const achievements = [
    { id: 1, name: 'First Win', desc: 'Win your first game', icon: '🏆', unlocked: true },
    { id: 2, name: 'Speed Demon', desc: 'Win in under 10 minutes', icon: '⚡', unlocked: true },
    { id: 3, name: 'Social Player', desc: 'Play 10 virtual games', icon: '📹', unlocked: true },
    { id: 4, name: 'Champion', desc: 'Win 50 games', icon: '👑', unlocked: false },
    { id: 5, name: 'Perfect Game', desc: 'Win without being captured', icon: '💎', unlocked: false },
    { id: 6, name: 'Marathon', desc: 'Play 100 games', icon: '🎮', unlocked: false },
  ];

  const recentActivity = [
    { action: 'Won a virtual game', time: '2 hours ago', icon: '🏆' },
    { action: 'Achievement unlocked: Social Player', time: '5 hours ago', icon: '📹' },
    { action: 'Joined room "Pro Championship"', time: 'Yesterday', icon: '🚪' },
    { action: 'Won a local game', time: 'Yesterday', icon: '🎲' },
    { action: 'Rating increased to 1450', time: '2 days ago', icon: '⭐' },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Profile Header */}
      <div className="glass-panel p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-5xl shadow-2xl">
            {user?.avatar || '🎮'}
          </div>
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={editForm.username}
                  onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                  className="input-field text-xl font-bold"
                  placeholder="Username"
                />
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="input-field"
                  placeholder="Email"
                />
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  className="input-field"
                  placeholder="Bio"
                  rows={2}
                />
                <div className="flex gap-2">
                  <button onClick={handleSave} className="btn-primary text-sm">Save</button>
                  <button onClick={() => setIsEditing(false)} className="btn-secondary text-sm">Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-white">{user?.username}</h1>
                <p className="text-white/60">{user?.email}</p>
                <p className="text-white/40 mt-2">{user?.bio || 'No bio yet. Click edit to add one!'}</p>
                <button onClick={() => setIsEditing(true)} className="btn-secondary text-sm mt-3">
                  ✏️ Edit Profile
                </button>
              </>
            )}
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-gradient">{user?.rating || 1200}</p>
            <p className="text-sm text-white/50">Rating</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card text-center">
          <p className="text-3xl font-bold text-white">{user?.gamesPlayed || 42}</p>
          <p className="text-sm text-white/50">Games Played</p>
        </div>
        <div className="glass-card text-center">
          <p className="text-3xl font-bold text-white">{user?.wins || 28}</p>
          <p className="text-sm text-white/50">Wins</p>
        </div>
        <div className="glass-card text-center">
          <p className="text-3xl font-bold text-white">{Math.round(((user?.wins || 28) / (user?.gamesPlayed || 42)) * 100)}%</p>
          <p className="text-sm text-white/50">Win Rate</p>
        </div>
        <div className="glass-card text-center">
          <p className="text-3xl font-bold text-white">#{Math.floor(Math.random() * 100) + 1}</p>
          <p className="text-sm text-white/50">Global Rank</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Achievements */}
        <div className="glass-card">
          <h2 className="text-lg font-semibold text-white mb-4">Achievements</h2>
          <div className="grid grid-cols-2 gap-3">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`p-3 rounded-xl border transition-all ${
                  achievement.unlocked
                    ? 'bg-indigo-500/10 border-indigo-500/30'
                    : 'bg-white/5 border-white/10 opacity-50'
                }`}
              >
                <div className="text-2xl mb-1">{achievement.icon}</div>
                <p className="text-sm font-medium text-white">{achievement.name}</p>
                <p className="text-xs text-white/50">{achievement.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-card">
          <h2 className="text-lg font-semibold text-white mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {recentActivity.map((activity, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-lg">
                  {activity.icon}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-white">{activity.action}</p>
                  <p className="text-xs text-white/50">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
