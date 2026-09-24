import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const toast = useToast();
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('aetherface_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('aetherface_token') || null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'

  useEffect(() => {
    const handleExpired = () => {
      setUser(null);
      setToken(null);
      toast.warning('Your session has expired. Please sign in again.', 'Session Expired');
      setIsAuthModalOpen(true);
    };

    window.addEventListener('aetherface:auth-expired', handleExpired);
    return () => window.removeEventListener('aetherface:auth-expired', handleExpired);
  }, [toast]);

  const login = async (username, password) => {
    const res = await api.auth.login(username, password);
    const userData = {
      username: res.username,
      fullName: res.fullName,
      role: res.role,
    };
    setUser(userData);
    setToken(res.token);
    localStorage.setItem('aetherface_user', JSON.stringify(userData));
    localStorage.setItem('aetherface_token', res.token);
    setIsAuthModalOpen(false);
    toast.success(`Welcome back, ${userData.fullName}!`, 'Signed In');
    return res;
  };

  const register = async (username, password, fullName) => {
    const res = await api.auth.register(username, password, fullName);
    toast.success('Account created successfully! You can now log in.', 'Registration Complete');
    setAuthMode('login');
    return res;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('aetherface_user');
    localStorage.removeItem('aetherface_token');
    toast.info('You have been signed out successfully.', 'Signed Out');
  };

  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuth = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        isAuthModalOpen,
        authMode,
        setAuthMode,
        openAuth,
        closeAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
