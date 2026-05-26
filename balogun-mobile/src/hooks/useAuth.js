import { createContext, useContext, useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { authAPI, resetClient } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initialized, setInitialized] = useState(false);

  const initialize = useCallback(async () => {
    const apiUrl = await SecureStore.getItemAsync('balogun_api_url');
    const token = await SecureStore.getItemAsync('balogun_token');
    const userStr = await SecureStore.getItemAsync('balogun_user');
    if (apiUrl) resetClient(apiUrl);
    if (token && userStr) {
      try { setUser(JSON.parse(userStr)); } catch {}
    }
    setInitialized(true);
  }, []);

  const login = useCallback(async (apiUrl, email, password) => {
    resetClient(apiUrl);
    await SecureStore.setItemAsync('balogun_api_url', apiUrl);
    const data = await authAPI.login(email, password);
    await SecureStore.setItemAsync('balogun_token', data.token);
    await SecureStore.setItemAsync('balogun_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  const register = useCallback(async (apiUrl, email, password) => {
    resetClient(apiUrl);
    await SecureStore.setItemAsync('balogun_api_url', apiUrl);
    const data = await authAPI.register(email, password);
    await SecureStore.setItemAsync('balogun_token', data.token);
    await SecureStore.setItemAsync('balogun_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(async () => {
    await authAPI.logout().catch(() => {});
    await SecureStore.deleteItemAsync('balogun_token');
    await SecureStore.deleteItemAsync('balogun_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, initialized, initialize, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
