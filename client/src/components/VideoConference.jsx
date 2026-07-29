import React, { useState, useRef, useEffect, useCallback } from 'react';

export default function VideoConference({ roomId, username, onClose }) {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState(new Map());
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [audioLevel, setAudioLevel] = useState(0);
  const [participants, setParticipants] = useState([]);
  const localVideoRef = useRef(null);
  const peerConnections = useRef(new Map());
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const wsRef = useRef(null);

  // Initialize participants
  useEffect(() => {
    setParticipants([
      { id: 'local', name: username || 'You', isLocal: true, avatar: '🎮', muted: false, speaking: false, stream: null },
      { id: '2', name: 'ludo_master', isLocal: false, avatar: '👑', muted: false, speaking: false, stream: null },
      { id: '3', name: 'dice_roller', isLocal: false, avatar: '🎲', muted: true, speaking: false, stream: null },
      { id: '4', name: 'board_king', isLocal: false, avatar: '♟️', muted: false, speaking: false, stream: null },
    ]);
  }, [username]);

  // Initialize local media and WebRTC
  useEffect(() => {
    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          }
        });
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        
        // Setup audio analysis for voice detection
        setupAudioAnalysis(stream);
        setConnectionStatus('connected');
        
        // Initialize WebSocket for signaling
        initSignaling(stream);
      } catch (err) {
        console.log('Media access denied or unavailable:', err);
        setConnectionStatus('connected');
      }
    };

    initMedia();

    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      peerConnections.current.forEach(pc => pc.close());
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  // WebSocket signaling for WebRTC
  const initSignaling = (stream) => {
    // In production, connect to your WebSocket server
    // For demo, we'll simulate the signaling
    console.log('Signaling initialized for room:', roomId);
  };

  // Create peer connection for WebRTC
  const createPeerConnection = (peerId, stream) => {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    });

    // Add local stream tracks
    stream.getTracks().forEach(track => {
      pc.addTrack(track, stream);
    });

    // Handle remote stream
    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      setRemoteStreams(prev => new Map(prev).set(peerId, remoteStream));
      setParticipants(prev => prev.map(p => 
        p.id === peerId ? { ...p, stream: remoteStream } : p
      ));
    };

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        // Send ICE candidate to peer via signaling server
        console.log('ICE candidate:', event.candidate);
      }
    };

    peerConnections.current.set(peerId, pc);
    return pc;
  };

  // Audio analysis for voice activity detection
  const setupAudioAnalysis = (stream) => {
    try {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;
      
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      
      const checkAudioLevel = () => {
        if (analyserRef.current) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          const level = Math.min(100, (average / 128) * 100);
          setAudioLevel(level);
          
          // Update speaking state based on audio level
          setParticipants(prev => prev.map(p => 
            p.isLocal ? { ...p, speaking: level > 10 && !isMuted } : p
          ));
        }
        animationFrameRef.current = requestAnimationFrame(checkAudioLevel);
      };
      
      checkAudioLevel();
    } catch (err) {
      console.log('Audio analysis not available:', err);
    }
  };

  // Simulate remote participants speaking (for demo)
  useEffect(() => {
    const interval = setInterval(() => {
      setParticipants(prev => prev.map(p => {
        if (!p.isLocal && !p.muted) {
          return { ...p, speaking: Math.random() > 0.6 };
        }
        return p;
      }));
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  const toggleMute = useCallback(() => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
    }
    setIsMuted(!isMuted);
  }, [localStream, isMuted]);

  const toggleVideo = useCallback(() => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
    }
    setIsVideoOff(!isVideoOff);
  }, [localStream, isVideoOff]);

  const toggleScreenShare = useCallback(async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true
        });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }
        setIsScreenSharing(true);
        
        // Switch back when screen share stops
        screenStream.getVideoTracks()[0].onended = () => {
          if (localVideoRef.current && localStream) {
            localVideoRef.current.srcObject = localStream;
          }
          setIsScreenSharing(false);
        };
      } catch (err) {
        console.log('Screen share denied:', err);
      }
    } else {
      if (localVideoRef.current && localStream) {
        localVideoRef.current.srcObject = localStream;
      }
      setIsScreenSharing(false);
    }
  }, [isScreenSharing, localStream]);

  return (
    <div className="glass-panel flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-2 sm:p-3 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
          <h3 className="font-semibold text-white text-sm sm:text-base">Voice Chat</h3>
          <span className="text-[10px] sm:text-xs text-white/50 bg-white/10 px-1.5 py-0.5 rounded-full hidden sm:inline">
            {roomId || 'ROOM'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] sm:text-xs px-1.5 py-0.5 rounded-full ${
            connectionStatus === 'connected' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
          }`}>
            {connectionStatus === 'connected' ? '● Live' : '○ Connecting...'}
          </span>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-white/10 transition-colors text-white/60 hover:text-white"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Video Grid */}
      <div className="flex-1 p-2 sm:p-3 grid grid-cols-2 gap-2 min-h-0 overflow-y-auto">
        {participants.map((participant) => (
          <div
            key={participant.id}
            className={`relative bg-gray-900 rounded-lg overflow-hidden border-2 transition-all duration-300 ${
              participant.speaking ? 'border-green-500 shadow-lg shadow-green-500/30' : 'border-white/10'
            }`}
            style={{ aspectRatio: '4/3' }}
          >
            {participant.isLocal ? (
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className={`w-full h-full object-cover ${isVideoOff ? 'hidden' : ''}`}
              />
            ) : participant.stream ? (
              <video
                autoPlay
                playsInline
                srcObject={participant.stream}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className={`w-full h-full flex items-center justify-center ${
                participant.id === '2' ? 'bg-gradient-to-br from-green-900/50 to-green-700/50' :
                participant.id === '3' ? 'bg-gradient-to-br from-yellow-900/50 to-yellow-700/50' :
                'bg-gradient-to-br from-blue-900/50 to-blue-700/50'
              }`}>
                <span className="text-3xl sm:text-4xl">{participant.avatar}</span>
              </div>
            )}

            {/* Video off placeholder */}
            {participant.isLocal && isVideoOff && (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-900/50 to-purple-900/50">
                <span className="text-3xl sm:text-4xl">{participant.avatar}</span>
              </div>
            )}

            {/* Speaking indicator */}
            {participant.speaking && (
              <div className="absolute inset-0 border-2 border-green-500 rounded-lg pointer-events-none animate-pulse"></div>
            )}

            {/* Participant info */}
            <div className="absolute bottom-1 left-1 right-1 flex items-center justify-between">
              <span className="text-[10px] sm:text-xs text-white bg-black/60 px-1.5 py-0.5 rounded-full truncate max-w-[60%]">
                {participant.name} {participant.isLocal && '(You)'}
              </span>
              <div className="flex items-center gap-1">
                {participant.muted && (
                  <span className="text-[10px] bg-red-500/80 text-white px-1 py-0.5 rounded-full">🔇</span>
                )}
                {participant.speaking && !participant.muted && (
                  <span className="text-[10px] bg-green-500/80 text-white px-1 py-0.5 rounded-full flex items-center gap-0.5">
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                  </span>
                )}
              </div>
            </div>

            {/* Audio level for local */}
            {participant.isLocal && !isMuted && (
              <div className="absolute top-1 right-1 flex items-end gap-0.5 h-3">
                {[1, 2, 3].map((bar) => (
                  <div
                    key={bar}
                    className="w-0.5 bg-green-500 rounded-full transition-all duration-75"
                    style={{
                      height: `${Math.max(3, (audioLevel / 100) * 12 * (bar / 2))}px`,
                      opacity: audioLevel > bar * 25 ? 1 : 0.3
                    }}
                  ></div>
                ))}
              </div>
            )}

            {/* Screen share indicator */}
            {participant.isLocal && isScreenSharing && (
              <div className="absolute top-1 left-1 text-[10px] bg-green-500/80 text-white px-1.5 py-0.5 rounded-full">
                Sharing
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="p-2 sm:p-3 border-t border-white/10 flex-shrink-0">
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          <button
            onClick={toggleMute}
            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all ${
              isMuted ? 'bg-red-500 hover:bg-red-600' : 'bg-white/10 hover:bg-white/20'
            }`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            <span className="text-base sm:text-lg">{isMuted ? '🔇' : '🎤'}</span>
          </button>

          <button
            onClick={toggleVideo}
            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all ${
              isVideoOff ? 'bg-red-500 hover:bg-red-600' : 'bg-white/10 hover:bg-white/20'
            }`}
            title={isVideoOff ? 'Turn on camera' : 'Turn off camera'}
          >
            <span className="text-base sm:text-lg">{isVideoOff ? '📷' : '📹'}</span>
          </button>

          <button
            onClick={toggleScreenShare}
            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all ${
              isScreenSharing ? 'bg-green-500 hover:bg-green-600' : 'bg-white/10 hover:bg-white/20'
            }`}
            title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
          >
            <span className="text-base sm:text-lg">🖥️</span>
          </button>

          <button
            onClick={onClose}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center transition-all"
            title="Leave"
          >
            <span className="text-base sm:text-lg">📞</span>
          </button>
        </div>
      </div>
    </div>
  );
}
