import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('bookease_token'));
  const [loading, setLoading] = useState(true);

  const saveAuth = useCallback((tokenValue, userData) => {
    localStorage.setItem('bookease_token', tokenValue);
    localStorage.setItem('bookease_user', JSON.stringify(userData));
    setToken(tokenValue);
    setUser(userData);
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem('bookease_token');
    localStorage.removeItem('bookease_user');
    setToken(null);
    setUser(null);
  }, []);

  // Restore user from server on mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('bookease_token');
      if (!storedToken) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await authService.me();
        setUser(data.data.user);
        setToken(storedToken);
      } catch {
        clearAuth();
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, [clearAuth]);

  const login = async (credentials) => {
    const { data } = await authService.login(credentials);
    saveAuth(data.data.token, data.data.user);
    return data.data.user;
  };

  const register = async (userData) => {
    const { data } = await authService.register(userData);
    saveAuth(data.data.token, data.data.user);
    return data.data.user;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // ignore logout errors
    } finally {
      clearAuth();
    }
  };

  const isAdmin = user?.role === 'ADMIN';
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, token, loading, isAdmin, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
