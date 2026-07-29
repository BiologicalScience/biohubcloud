import React, { useState, useRef, useEffect, useCallback } from 'react';

export default function VideoConference({ roomId, username, onClose }) {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState(new Map());
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const localVideoRef = useRef(null);
  const peerConnections = useRef(new Map());
  const wsRef = useRef(null);

  // Simulated participants for demo
  const [participants, setParticipants] = useState([
    { id: '1', name: username || 'You', isLocal: true, avatar: '🎮' },
    { id: '2', name: 'ludo_master', isLocal: false, avatar: '👑', muted: false },
    { id: '3', name: 'dice_roller', isLocal: false, avatar: '🎲', muted: true },
    { id: '4', name: 'board_king', isLocal: false, avatar: '♟️', muted: false },
  ]);

  useEffect(() => {
    // Initialize local media
    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' },
          audio: true
        });
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        setConnectionStatus('connected');
      } catch (err) {
        console.log('Media access denied or unavailable:', err);
        setConnectionStatus('connected'); // Continue in demo mode
      }
    };

    initMedia();

    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const toggleMute = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
    }
    setIsMuted(!isMuted);
  };

  const toggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
    }
    setIsVideoOff(!isVideoOff);
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true
        });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }
        setIsScreenSharing(true);
      } catch (err) {
        console.log('Screen share denied:', err);
      }
    } else {
      if (localVideoRef.current && localStream) {
        localVideoRef.current.srcObject = localStream;
      }
      setIsScreenSharing(false);
    }
  };

  return (
    <div className="glass-panel flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
          <h3 className="font-semibold text-white">Virtual Conference</h3>
          <span className="text-xs text-white/50 bg-white/10 px-2 py-1 rounded-full">
            Room: {roomId || 'DEMO'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded-full ${
            connectionStatus === 'connected' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
          }`}>
            {connectionStatus === 'connected' ? '● Live' : '○ Connecting...'}
          </span>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white/60 hover:text-white"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Video Grid */}
      <div className="flex-1 p-4 grid grid-cols-2 gap-3 min-h-0">
        {participants.map((participant) => (
          <div
            key={participant.id}
            className="relative bg-black/40 rounded-xl overflow-hidden border border-white/10"
          >
            {participant.isLocal ? (
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className={`w-full h-full object-cover ${isVideoOff ? 'hidden' : ''}`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-900/50 to-purple-900/50">
                <span className="text-6xl">{participant.avatar}</span>
              </div>
            )}

            {/* Video off placeholder */}
            {participant.isLocal && isVideoOff && (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-900/50 to-purple-900/50">
                <span className="text-6xl">{participant.avatar}</span>
              </div>
            )}

            {/* Participant info */}
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
              <span className="text-xs text-white bg-black/50 px-2 py-1 rounded-full">
                {participant.name} {participant.isLocal && '(You)'}
              </span>
              {participant.muted && (
                <span className="text-xs bg-red-500/80 text-white px-2 py-1 rounded-full">🔇</span>
              )}
            </div>

            {/* Screen share indicator */}
            {participant.isLocal && isScreenSharing && (
              <div className="absolute top-2 left-2 text-xs bg-green-500/80 text-white px-2 py-1 rounded-full">
                Sharing Screen
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={toggleMute}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              isMuted ? 'bg-red-500 hover:bg-red-600' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            <span className="text-xl">{isMuted ? '🔇' : '🎤'}</span>
          </button>

          <button
            onClick={toggleVideo}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              isVideoOff ? 'bg-red-500 hover:bg-red-600' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            <span className="text-xl">{isVideoOff ? '📷' : '📹'}</span>
          </button>

          <button
            onClick={toggleScreenShare}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              isScreenSharing ? 'bg-green-500 hover:bg-green-600' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            <span className="text-xl">🖥️</span>
          </button>

          <button
            onClick={onClose}
            className="w-12 h-12 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center transition-all"
          >
            <span className="text-xl">📞</span>
          </button>
        </div>
      </div>
    </div>
  );
}
