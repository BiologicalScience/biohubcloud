import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import VideoConference from '../components/VideoConference';

export default function VirtualPlay() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showConference, setShowConference] = useState(false);
  const [roomCode, setRoomCode] = useState('');
  const [activeRoom, setActiveRoom] = useState(null);

  const publicRooms = [
    { id: 'ROOM-001', name: 'Beginners Welcome', players: 2, max: 4, host: 'ludo_master' },
    { id: 'ROOM-002', name: 'Pro Players Only', players: 3, max: 4, host: 'board_king' },
    { id: 'ROOM-003', name: 'Fun & Casual', players: 1, max: 4, host: 'dice_roller' },
    { id: 'ROOM-004', name: 'Tournament Room', players: 4, max: 4, host: 'player_one' },
  ];

  const createRoom = () => {
    const newRoom = {
      id: 'ROOM-' + Math.random().toString(36).substr(2, 5).toUpperCase(),
      name: `${user?.username}'s Room`,
      players: 1,
      max: 4,
      host: user?.username
    };
    setActiveRoom(newRoom);
    setShowConference(true);
  };

  const joinRoom = (room) => {
    setActiveRoom(room);
    setShowConference(true);
  };

  const joinByCode = () => {
    if (roomCode.trim()) {
      setActiveRoom({
        id: roomCode,
        name: 'Private Room',
        players: 1,
        max: 4,
        host: 'Unknown'
      });
      setShowConference(true);
    }
  };

  if (showConference && activeRoom) {
    return (
      <div className="p-2 sm:p-4 h-full flex flex-col">
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-2 sm:gap-4 min-h-0">
          {/* Video Conference */}
          <div className="lg:col-span-2 min-h-[300px] sm:min-h-[400px]">
            <VideoConference
              roomId={activeRoom.id}
              username={user?.username}
              onClose={() => setShowConference(false)}
            />
          </div>

          {/* Game Area */}
          <div className="space-y-2 sm:space-y-4">
            <div className="glass-card">
              <h3 className="font-semibold text-white mb-2 sm:mb-3 text-sm sm:text-base">Game Controls</h3>
              <p className="text-xs sm:text-sm text-white/60 mb-3 sm:mb-4">
                Game board will appear here when host starts the game.
              </p>
              <button
                onClick={() => navigate('/local')}
                className="btn-primary w-full text-sm sm:text-base"
              >
                Open Game Board
              </button>
            </div>

            <div className="glass-card">
              <h3 className="font-semibold text-white mb-2 sm:mb-3 text-sm sm:text-base">Room Info</h3>
              <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-white/50">Room ID</span>
                  <span className="text-white font-mono">{activeRoom.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/50">Players</span>
                  <span className="text-white">{activeRoom.players}/{activeRoom.max}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/50">Host</span>
                  <span className="text-white">{activeRoom.host}</span>
                </div>
              </div>
            </div>

            <div className="glass-card">
              <h3 className="font-semibold text-white mb-2 sm:mb-3 text-sm sm:text-base">Participants</h3>
              <div className="space-y-1.5 sm:space-y-2">
                <div className="flex items-center gap-2 p-1.5 sm:p-2 bg-white/5 rounded-lg">
                  <span className="text-sm sm:text-base">🎮</span>
                  <span className="text-xs sm:text-sm text-white">{user?.username} (You)</span>
                  <span className="ml-auto text-[10px] sm:text-xs text-green-400">Host</span>
                </div>
                <div className="flex items-center gap-2 p-1.5 sm:p-2 bg-white/5 rounded-lg">
                  <span className="text-sm sm:text-base">👑</span>
                  <span className="text-xs sm:text-sm text-white">ludo_master</span>
                </div>
                <div className="flex items-center gap-2 p-1.5 sm:p-2 bg-white/5 rounded-lg">
                  <span className="text-sm sm:text-base">🎲</span>
                  <span className="text-xs sm:text-sm text-white">dice_roller</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="glass-panel p-4 sm:p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 sm:w-64 h-48 sm:h-64 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <h1 className="text-xl sm:text-2xl font-bold text-white mb-2">📹 Virtual Play</h1>
          <p className="text-sm sm:text-base text-white/60">Play Ludo with voice & video chat - see and talk to other players!</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <button
          onClick={createRoom}
          className="glass-card hover:scale-[1.02] transition-all duration-300 text-left border border-indigo-500/30"
        >
          <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">➕</div>
          <h3 className="text-base sm:text-lg font-semibold text-white">Create Room</h3>
          <p className="text-xs sm:text-sm text-white/50">Start a new virtual game room with voice chat</p>
        </button>

        <div className="glass-card border border-purple-500/30">
          <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">🔑</div>
          <h3 className="text-base sm:text-lg font-semibold text-white mb-2 sm:mb-3">Join by Code</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="Enter room code"
              className="input-field flex-1 text-sm sm:text-base"
            />
            <button onClick={joinByCode} className="btn-primary px-3 sm:px-4 text-sm sm:text-base">
              Join
            </button>
          </div>
        </div>
      </div>

      {/* Public Rooms */}
      <div>
        <h2 className="text-base sm:text-lg font-semibold text-white mb-3 sm:mb-4">Public Rooms</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {publicRooms.map((room) => (
            <div key={room.id} className="glass-card hover:border-indigo-500/50 transition-all">
              <div className="flex items-start justify-between mb-2 sm:mb-3">
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-white text-sm sm:text-base truncate">{room.name}</h3>
                  <p className="text-xs sm:text-sm text-white/50">Hosted by {room.host}</p>
                </div>
                <span className="text-[10px] sm:text-xs font-mono bg-white/10 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-white/70 ml-2 flex-shrink-0">
                  {room.id}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-1.5 sm:-space-x-2">
                    {Array(Math.min(room.players, 4)).fill(0).map((_, i) => (
                      <div key={i} className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 border-2 border-slate-900 flex items-center justify-center text-[10px] sm:text-xs">
                        {['🎮', '👑', '🎲', '♟️'][i]}
                      </div>
                    ))}
                  </div>
                  <span className="text-xs sm:text-sm text-white/60">{room.players}/{room.max}</span>
                </div>
                <button
                  onClick={() => joinRoom(room)}
                  disabled={room.players >= room.max}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                    room.players >= room.max
                      ? 'bg-white/5 text-white/30 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                >
                  {room.players >= room.max ? 'Full' : 'Join'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* How it Works */}
      <div className="glass-card">
        <h2 className="text-base sm:text-lg font-semibold text-white mb-3 sm:mb-4">How Virtual Play Works</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="text-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-1.5 sm:mb-2 bg-indigo-500/20 rounded-xl flex items-center justify-center text-xl sm:text-2xl">1</div>
            <p className="text-[10px] sm:text-sm text-white/70">Create or join a room</p>
          </div>
          <div className="text-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-1.5 sm:mb-2 bg-indigo-500/20 rounded-xl flex items-center justify-center text-xl sm:text-2xl">2</div>
            <p className="text-[10px] sm:text-sm text-white/70">Enable mic & camera</p>
          </div>
          <div className="text-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-1.5 sm:mb-2 bg-indigo-500/20 rounded-xl flex items-center justify-center text-xl sm:text-2xl">3</div>
            <p className="text-[10px] sm:text-sm text-white/70">Talk to players live</p>
          </div>
          <div className="text-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-1.5 sm:mb-2 bg-indigo-500/20 rounded-xl flex items-center justify-center text-xl sm:text-2xl">4</div>
            <p className="text-[10px] sm:text-sm text-white/70">Play Ludo together!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
