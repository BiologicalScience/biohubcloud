import React, { useState, useRef, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';

export default function Chat() {
  const { chatMessages, addChatMessage } = useGame();
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (message.trim()) {
      addChatMessage({
        username: user?.username || 'Player',
        text: message.trim(),
        avatar: user?.avatar || '🎮'
      });
      setMessage('');
    }
  };

  const quickMessages = ['Good move!', 'Nice!', 'Let\'s go!', '😄', '🎉', '👏'];

  return (
    <div className="glass-card flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-lg">💬</span>
          <h3 className="font-semibold text-white">Game Chat</h3>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 rounded hover:bg-white/10 transition-colors"
        >
          {isOpen ? '▼' : '▲'}
        </button>
      </div>

      {isOpen && (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[200px] max-h-[300px]">
            {chatMessages.length === 0 ? (
              <div className="text-center text-white/40 py-8">
                <p className="text-2xl mb-2">💬</p>
                <p className="text-sm">No messages yet</p>
                <p className="text-xs">Say hello to other players!</p>
              </div>
            ) : (
              chatMessages.map((msg, i) => (
                <div key={i} className="flex gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center text-sm flex-shrink-0">
                    {msg.avatar || '🎮'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white/50 font-medium">{msg.username}</p>
                    <p className="text-sm text-white/90 break-words">{msg.text}</p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Messages */}
          <div className="px-3 pb-2">
            <div className="flex flex-wrap gap-1">
              {quickMessages.map((qm, i) => (
                <button
                  key={i}
                  onClick={() => {
                    addChatMessage({
                      username: user?.username || 'Player',
                      text: qm,
                      avatar: user?.avatar || '🎮'
                    });
                  }}
                  className="px-2 py-1 text-xs bg-white/10 hover:bg-white/20 rounded-full text-white/70 hover:text-white transition-colors"
                >
                  {qm}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-3 border-t border-white/10">
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-white/5 border border-white/20 rounded-xl px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white text-sm font-medium transition-colors"
              >
                Send
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
