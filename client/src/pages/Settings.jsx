import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { user, logout } = useAuth();
  const [settings, setSettings] = useState({
    soundEffects: true,
    backgroundMusic: false,
    diceAnimation: true,
    pieceAnimation: true,
    timer: 30,
    autoMove: false,
    showValidMoves: true,
    notifications: true,
    darkMode: true,
    language: 'en'
  });

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const SettingToggle = ({ label, description, value, onChange, icon }) => (
    <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
      <div className="flex items-center gap-3">
        <span className="text-xl">{icon}</span>
        <div>
          <p className="font-medium text-white">{label}</p>
          <p className="text-sm text-white/50">{description}</p>
        </div>
      </div>
      <button
        onClick={onChange}
        className={`w-12 h-6 rounded-full transition-all duration-300 ${
          value ? 'bg-indigo-600' : 'bg-white/20'
        }`}
      >
        <div className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${
          value ? 'translate-x-6' : 'translate-x-0.5'
        }`}></div>
      </button>
    </div>
  );

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-white/60">Customize your gaming experience</p>
      </div>

      {/* Game Settings */}
      <div className="glass-card">
        <h2 className="text-lg font-semibold text-white mb-4">🎮 Game Settings</h2>
        <div className="space-y-3">
          <SettingToggle
            label="Sound Effects"
            description="Play sounds for dice rolls and moves"
            value={settings.soundEffects}
            onChange={() => toggleSetting('soundEffects')}
            icon="🔊"
          />
          <SettingToggle
            label="Background Music"
            description="Play ambient music during games"
            value={settings.backgroundMusic}
            onChange={() => toggleSetting('backgroundMusic')}
            icon="🎵"
          />
          <SettingToggle
            label="Dice Animation"
            description="Show rolling animation when dice is thrown"
            value={settings.diceAnimation}
            onChange={() => toggleSetting('diceAnimation')}
            icon="🎲"
          />
          <SettingToggle
            label="Piece Animation"
            description="Animate piece movements on the board"
            value={settings.pieceAnimation}
            onChange={() => toggleSetting('pieceAnimation')}
            icon="♟️"
          />
          <SettingToggle
            label="Show Valid Moves"
            description="Highlight possible moves for selected piece"
            value={settings.showValidMoves}
            onChange={() => toggleSetting('showValidMoves')}
            icon="💡"
          />
          <SettingToggle
            label="Auto Move"
            description="Automatically move when only one option available"
            value={settings.autoMove}
            onChange={() => toggleSetting('autoMove')}
            icon="⚡"
          />
        </div>
      </div>

      {/* Timer Settings */}
      <div className="glass-card">
        <h2 className="text-lg font-semibold text-white mb-4">⏱️ Timer Settings</h2>
        <div className="p-4 bg-white/5 rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <p className="font-medium text-white">Move Timer</p>
            <span className="text-indigo-400 font-semibold">{settings.timer}s</span>
          </div>
          <input
            type="range"
            min="10"
            max="60"
            step="5"
            value={settings.timer}
            onChange={(e) => setSettings(prev => ({ ...prev, timer: parseInt(e.target.value) }))}
            className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-white/50 mt-2">
            <span>10s</span>
            <span>60s</span>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="glass-card">
        <h2 className="text-lg font-semibold text-white mb-4">🔔 Notifications</h2>
        <div className="space-y-3">
          <SettingToggle
            label="Push Notifications"
            description="Get notified when it's your turn"
            value={settings.notifications}
            onChange={() => toggleSetting('notifications')}
            icon="🔔"
          />
        </div>
      </div>

      {/* Display Settings */}
      <div className="glass-card">
        <h2 className="text-lg font-semibold text-white mb-4">🎨 Display</h2>
        <div className="space-y-3">
          <SettingToggle
            label="Dark Mode"
            description="Use dark theme for the interface"
            value={settings.darkMode}
            onChange={() => toggleSetting('darkMode')}
            icon="🌙"
          />
          <div className="p-4 bg-white/5 rounded-xl">
            <p className="font-medium text-white mb-3">Language</p>
            <select
              value={settings.language}
              onChange={(e) => setSettings(prev => ({ ...prev, language: e.target.value }))}
              className="input-field"
            >
              <option value="en">English</option>
              <option value="bn">বাংলা (Bengali)</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="es">Español</option>
            </select>
          </div>
        </div>
      </div>

      {/* Account Settings */}
      <div className="glass-card">
        <h2 className="text-lg font-semibold text-white mb-4">👤 Account</h2>
        <div className="space-y-3">
          <button className="w-full p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors text-left flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xl">🔒</span>
              <div>
                <p className="font-medium text-white">Change Password</p>
                <p className="text-sm text-white/50">Update your account password</p>
              </div>
            </div>
            <span className="text-white/50">→</span>
          </button>
          <button className="w-full p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors text-left flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xl">📧</span>
              <div>
                <p className="font-medium text-white">Email Preferences</p>
                <p className="text-sm text-white/50">Manage email notifications</p>
              </div>
            </div>
            <span className="text-white/50">→</span>
          </button>
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full p-4 bg-red-500/10 rounded-xl hover:bg-red-500/20 transition-colors text-left flex items-center gap-3"
          >
            <span className="text-xl">🚪</span>
            <div>
              <p className="font-medium text-red-400">Logout</p>
              <p className="text-sm text-white/50">Sign out of your account</p>
            </div>
          </button>
        </div>
      </div>

      {/* App Info */}
      <div className="glass-card text-center">
        <div className="text-3xl mb-2">🎯</div>
        <h3 className="font-semibold text-white">Virtual Ludu</h3>
        <p className="text-sm text-white/50">Version 1.0.0</p>
        <p className="text-xs text-white/30 mt-2">Made with ❤️ for Ludo lovers</p>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel p-6 max-w-sm w-full text-center">
            <div className="text-4xl mb-4">🚪</div>
            <h2 className="text-xl font-bold text-white mb-2">Logout?</h2>
            <p className="text-white/60 mb-6">Are you sure you want to sign out?</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={logout}
                className="btn-danger flex-1"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
