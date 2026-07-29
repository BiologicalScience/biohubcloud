import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Rooms() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoom, setNewRoom] = useState({
    name: '',
    maxPlayers: 4,
    mode: 'local',
    timer: 30
  });

  const [rooms, setRooms] = useState([
    { id: '1', name: 'Beginners Welcome', host: 'ludo_master', players: [{ name: 'ludo_master', avatar: '👑' }, { name: 'player_one', avatar: '🎮' }], maxPlayers: 4, mode: 'virtual', status: 'waiting', createdAt: new Date().toISOString() },
    { id: '2', name: 'Pro Championship', host: 'board_king', players: [{ name: 'board_king', avatar: '♟️' }, { name: 'dice_roller', avatar: '🎲' }, { name: 'ludo_master', avatar: '👑' }], maxPlayers: 4, mode: 'virtual', status: 'waiting', createdAt: new Date().toISOString() },
    { id: '3', name: 'Quick Match', host: 'dice_roller', players: [{ name: 'dice_roller', avatar: '🎲' }], maxPlayers: 2, mode: 'local', status: 'waiting', createdAt: new Date().toISOString() },
    { id: '4', name: 'Tournament Finals', host: 'player_one', players: [{ name: 'player_one', avatar: '🎮' }, { name: 'board_king', avatar: '♟️' }, { name: 'dice_roller', avatar: '🎲' }, { name: 'ludo_master', avatar: '👑' }], maxPlayers: 4, mode: 'virtual', status: 'playing', createdAt: new Date().toISOString() },
  ]);

  const createRoom = () => {
    const room = {
      id: Date.now().toString(),
      name: newRoom.name || `${user?.username}'s Room`,
      host: user?.username,
      players: [{ name: user?.username, avatar: user?.avatar || '🎮' }],
      maxPlayers: newRoom.maxPlayers,
      mode: newRoom.mode,
      status: 'waiting',
      createdAt: new Date().toISOString()
    };
    setRooms([room, ...rooms]);
    setShowCreateModal(false);
    navigate(`/game/${room.id}`);
  };

  const joinRoom = (room) => {
    if (room.players.length < room.maxPlayers) {
      navigate(`/game/${room.id}`);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Game Rooms</h1>
          <p className="text-white/60">Join an existing room or create your own</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
        >
          + Create Room
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card text-center">
          <p className="text-2xl font-bold text-white">{rooms.length}</p>
          <p className="text-sm text-white/50">Total Rooms</p>
        </div>
        <div className="glass-card text-center">
          <p className="text-2xl font-bold text-white">{rooms.filter(r => r.status === 'waiting').length}</p>
          <p className="text-sm text-white/50">Open Rooms</p>
        </div>
        <div className="glass-card text-center">
          <p className="text-2xl font-bold text-white">{rooms.reduce((acc, r) => acc + r.players.length, 0)}</p>
          <p className="text-sm text-white/50">Players Online</p>
        </div>
      </div>

      {/* Rooms List */}
      <div className="grid md:grid-cols-2 gap-4">
        {rooms.map((room) => (
          <div key={room.id} className="glass-card hover:border-indigo-500/50 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-white">{room.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    room.status === 'waiting' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {room.status === 'waiting' ? 'Open' : 'In Game'}
                  </span>
                </div>
                <p className="text-sm text-white/50">Host: {room.host}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-lg ${
                room.mode === 'virtual' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
              }`}>
                {room.mode === 'virtual' ? '📹 Virtual' : '🎲 Local'}
              </span>
            </div>

            {/* Players */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {room.players.map((player, i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 border-2 border-slate-900 flex items-center justify-center text-sm">
                      {player.avatar}
                    </div>
                  ))}
                  {Array(room.maxPlayers - room.players.length).fill(0).map((_, i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-white/5 border-2 border-dashed border-white/20 flex items-center justify-center text-xs text-white/30">
                      +
                    </div>
                  ))}
                </div>
                <span className="text-sm text-white/60">{room.players.length}/{room.maxPlayers}</span>
              </div>
              <button
                onClick={() => joinRoom(room)}
                disabled={room.players.length >= room.maxPlayers || room.status === 'playing'}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  room.players.length >= room.maxPlayers || room.status === 'playing'
                    ? 'bg-white/5 text-white/30 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {room.status === 'playing' ? 'In Game' : room.players.length >= room.maxPlayers ? 'Full' : 'Join'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {rooms.length === 0 && (
        <div className="glass-card text-center py-12">
          <div className="text-4xl mb-4">🎮</div>
          <h3 className="text-lg font-semibold text-white mb-2">No Rooms Yet</h3>
          <p className="text-white/50 mb-4">Be the first to create a game room!</p>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary">
            Create Room
          </button>
        </div>
      )}

      {/* Create Room Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel p-6 max-w-md w-full">
            <h2 className="text-xl font-bold text-white mb-6">Create New Room</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Room Name</label>
                <input
                  type="text"
                  value={newRoom.name}
                  onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
                  className="input-field"
                  placeholder="Enter room name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Max Players</label>
                <div className="grid grid-cols-3 gap-2">
                  {[2, 3, 4].map(num => (
                    <button
                      key={num}
                      onClick={() => setNewRoom({ ...newRoom, maxPlayers: num })}
                      className={`py-2 rounded-xl font-medium transition-all ${
                        newRoom.maxPlayers === num
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white/10 text-white/70 hover:bg-white/20'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Game Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setNewRoom({ ...newRoom, mode: 'local' })}
                    className={`py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                      newRoom.mode === 'local'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                  >
                    🎲 Local
                  </button>
                  <button
                    onClick={() => setNewRoom({ ...newRoom, mode: 'virtual' })}
                    className={`py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                      newRoom.mode === 'virtual'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                  >
                    📹 Virtual
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button onClick={createRoom} className="btn-primary flex-1">
                Create Room
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
