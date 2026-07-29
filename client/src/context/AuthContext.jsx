import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('ludu_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // Simulate API call
    const mockUser = {
      id: 'user-' + Date.now(),
      username: email.split('@')[0],
      email,
      avatar: ['🎮', '👑', '🎲', '♟️', '🏆', '⭐'][Math.floor(Math.random() * 6)],
      rating: 1200 + Math.floor(Math.random() * 400),
      gamesPlayed: Math.floor(Math.random() * 50),
      wins: Math.floor(Math.random() * 30),
      createdAt: new Date().toISOString()
    };
    setUser(mockUser);
    localStorage.setItem('ludu_user', JSON.stringify(mockUser));
    return mockUser;
  };

  const register = async (username, email, password) => {
    const mockUser = {
      id: 'user-' + Date.now(),
      username,
      email,
      avatar: ['🎮', '👑', '🎲', '♟️', '🏆', '⭐'][Math.floor(Math.random() * 6)],
      rating: 1200,
      gamesPlayed: 0,
      wins: 0,
      createdAt: new Date().toISOString()
    };
    setUser(mockUser);
    localStorage.setItem('ludu_user', JSON.stringify(mockUser));
    return mockUser;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ludu_user');
  };

  const updateUser = (updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem('ludu_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
