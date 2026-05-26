import { createContext, useContext, useState, useCallback } from 'react';
import { auth } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('balogun_user')); } catch { return null; }
  });

  const login = useCallback(async (email, password) => {
    const data = await auth.login(email, password);
    localStorage.setItem('balogun_token', data.token);
    localStorage.setItem('balogun_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  const register = useCallback(async (email, password) => {
    const data = await auth.register(email, password);
    localStorage.setItem('balogun_token', data.token);
    localStorage.setItem('balogun_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(async () => {
    await auth.logout().catch(() => {});
    localStorage.removeItem('balogun_token');
    localStorage.removeItem('balogun_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
