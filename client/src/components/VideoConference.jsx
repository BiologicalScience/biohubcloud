import React, { useState, useRef, useEffect, useCallback } from 'react';

export default function VideoConference({ roomId, username, onClose }) {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState(new Map());
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [audioLevel, setAudioLevel] = useState(0);
  const localVideoRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Simulated participants for demo with voice activity
  const [participants, setParticipants] = useState([
    { id: '1', name: username || 'You', isLocal: true, avatar: '🎮', muted: false, speaking: false },
    { id: '2', name: 'ludo_master', isLocal: false, avatar: '👑', muted: false, speaking: false },
    { id: '3', name: 'dice_roller', isLocal: false, avatar: '🎲', muted: true, speaking: false },
    { id: '4', name: 'board_king', isLocal: false, avatar: '♟️', muted: false, speaking: false },
  ]);

  // Initialize local media with voice detection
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
    };
  }, []);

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

  // Simulate remote participants speaking
  useEffect(() => {
    const interval = setInterval(() => {
      setParticipants(prev => prev.map(p => {
        if (!p.isLocal && !p.muted) {
          return { ...p, speaking: Math.random() > 0.7 };
        }
        return p;
      }));
    }, 2000);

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
      <div className="flex items-center justify-between p-3 sm:p-4 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-2 h-2 sm:w-3 sm:h-3 bg-red-500 rounded-full animate-pulse"></div>
          <h3 className="font-semibold text-white text-sm sm:text-base">Voice Chat</h3>
          <span className="text-[10px] sm:text-xs text-white/50 bg-white/10 px-1.5 sm:px-2 py-0.5 rounded-full hidden sm:inline">
            {roomId || 'DEMO'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full ${
            connectionStatus === 'connected' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
          }`}>
            {connectionStatus === 'connected' ? '● Live' : '○ Connecting...'}
          </span>
          <button
            onClick={onClose}
            className="p-1 sm:p-2 rounded-lg hover:bg-white/10 transition-colors text-white/60 hover:text-white"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Video Grid - Responsive */}
      <div className="flex-1 p-2 sm:p-4 grid grid-cols-2 gap-2 sm:gap-3 min-h-0 overflow-y-auto">
        {participants.map((participant) => (
          <div
            key={participant.id}
            className={`relative bg-black/40 rounded-lg sm:rounded-xl overflow-hidden border transition-all duration-300 ${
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
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-900/50 to-purple-900/50">
                <span className="text-3xl sm:text-5xl">{participant.avatar}</span>
              </div>
            )}

            {/* Video off placeholder */}
            {participant.isLocal && isVideoOff && (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-900/50 to-purple-900/50">
                <span className="text-3xl sm:text-5xl">{participant.avatar}</span>
              </div>
            )}

            {/* Speaking indicator ring */}
            {participant.speaking && (
              <div className="absolute inset-0 border-2 border-green-500 rounded-lg sm:rounded-xl animate-pulse pointer-events-none"></div>
            )}

            {/* Participant info */}
            <div className="absolute bottom-1 sm:bottom-2 left-1 sm:left-2 right-1 sm:right-2 flex items-center justify-between">
              <span className="text-[10px] sm:text-xs text-white bg-black/60 px-1.5 sm:px-2 py-0.5 rounded-full truncate max-w-[60%]">
                {participant.name} {participant.isLocal && '(You)'}
              </span>
              <div className="flex items-center gap-1">
                {participant.muted && (
                  <span className="text-[10px] sm:text-xs bg-red-500/80 text-white px-1 sm:px-1.5 py-0.5 rounded-full">🔇</span>
                )}
                {participant.speaking && !participant.muted && (
                  <span className="text-[10px] sm:text-xs bg-green-500/80 text-white px-1 sm:px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full animate-pulse"></span>
                  </span>
                )}
              </div>
            </div>

            {/* Audio level indicator for local */}
            {participant.isLocal && !isMuted && (
              <div className="absolute top-1 sm:top-2 right-1 sm:right-2 flex items-end gap-0.5 h-3 sm:h-4">
                {[1, 2, 3].map((bar) => (
                  <div
                    key={bar}
                    className="w-0.5 sm:w-1 bg-green-500 rounded-full transition-all duration-100"
                    style={{
                      height: `${Math.max(4, (audioLevel / 100) * 16 * (bar / 2))}px`,
                      opacity: audioLevel > bar * 30 ? 1 : 0.3
                    }}
                  ></div>
                ))}
              </div>
            )}

            {/* Screen share indicator */}
            {participant.isLocal && isScreenSharing && (
              <div className="absolute top-1 sm:top-2 left-1 sm:left-2 text-[10px] sm:text-xs bg-green-500/80 text-white px-1.5 sm:px-2 py-0.5 rounded-full">
                Sharing
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Controls - Responsive */}
      <div className="p-3 sm:p-4 border-t border-white/10 flex-shrink-0">
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          <button
            onClick={toggleMute}
            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all ${
              isMuted ? 'bg-red-500 hover:bg-red-600' : 'bg-white/10 hover:bg-white/20'
            }`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            <span className="text-lg sm:text-xl">{isMuted ? '🔇' : '🎤'}</span>
          </button>

          <button
            onClick={toggleVideo}
            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all ${
              isVideoOff ? 'bg-red-500 hover:bg-red-600' : 'bg-white/10 hover:bg-white/20'
            }`}
            title={isVideoOff ? 'Turn on camera' : 'Turn off camera'}
          >
            <span className="text-lg sm:text-xl">{isVideoOff ? '📷' : '📹'}</span>
          </button>

          <button
            onClick={toggleScreenShare}
            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all ${
              isScreenSharing ? 'bg-green-500 hover:bg-green-600' : 'bg-white/10 hover:bg-white/20'
            }`}
            title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
          >
            <span className="text-lg sm:text-xl">🖥️</span>
          </button>

          <button
            onClick={onClose}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center transition-all"
            title="Leave"
          >
            <span className="text-lg sm:text-xl">📞</span>
          </button>
        </div>
      </div>
    </div>
  );
}
