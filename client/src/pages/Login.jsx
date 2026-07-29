import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="floating-orb w-96 h-96 bg-indigo-600 top-0 left-0"></div>
      <div className="floating-orb w-80 h-80 bg-purple-600 bottom-0 right-0"></div>
      <div className="floating-orb w-64 h-64 bg-pink-600 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-4xl shadow-2xl shadow-indigo-500/30">
            🎯
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Virtual Ludu</h1>
          <p className="text-white/60">Play Ludo with friends, anywhere</p>
        </div>

        {/* Login Form */}
        <div className="glass-panel p-8">
          <h2 className="text-xl font-semibold text-white mb-6">Welcome Back</h2>
          
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-300 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="Enter your email"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="Enter your password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-white/60">
              Don't have an account?{' '}
              <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium">
                Sign Up
              </Link>
            </p>
          </div>

          {/* Demo Login */}
          <div className="mt-6 pt-6 border-t border-white/10">
            <p className="text-center text-white/40 text-sm mb-3">Quick Demo Access</p>
            <button
              onClick={() => {
                setEmail('player1@ludu.com');
                setPassword('demo123');
              }}
              className="btn-secondary w-full text-sm"
            >
              🎮 Use Demo Account
            </button>
          </div>
        </div>

        {/* Features */}
        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl mb-2">🎲</div>
            <p className="text-xs text-white/50">Classic Rules</p>
          </div>
          <div className="text-center">
            <div className="text-2xl mb-2">📹</div>
            <p className="text-xs text-white/50">Video Chat</p>
          </div>
          <div className="text-center">
            <div className="text-2xl mb-2">🌍</div>
            <p className="text-xs text-white/50">Play Online</p>
          </div>
        </div>
      </div>
    </div>
  );
}
