import React, { createContext, useState, useCallback, useEffect } from 'react';
import * as api from '../services/api';
import { storage } from '../services';
import { clearLocalDatabase } from '../database';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [user, setUser] = useState(null);
  const [activeModule, setActiveModule] = useState('engineer'); // 'engineer' | 'admin'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Realizar logout e limpar SecureStore e dados locais
  const logout = useCallback(async () => {
    api.clearAuthToken();
    setUser(null);
    setIsLoggedIn(false);
    setError(null);
    try {
      await storage.clearAuthSession();
      await clearLocalDatabase();
    } catch (e) {
      console.warn('[AuthContext] Erro ao limpar SecureStore/SQLite no logout:', e);
    }
  }, []);

  // Restaura sessão salva no SecureStore ao inicializar o app
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const session = await storage.getAuthSession();
        if (session && session.token) {
          api.setAuthToken(session.token);
          const savedUser = session.user || { token: session.token };
          setUser(savedUser);
          setIsLoggedIn(true);

          const initialModule = savedUser.role === 'ADMIN' ? 'admin' : 'engineer';
          setActiveModule(initialModule);

          // Tenta atualizar perfil em segundo plano
          try {
            const profile = await api.auth.profile();
            if (profile && profile.id) {
              const updatedUser = {
                ...savedUser,
                ...profile,
                token: session.token,
              };
              setUser(updatedUser);
              await storage.setAuthSession(session.token, updatedUser);
            }
          } catch (profileErr) {
            console.log('[AuthContext] Modo offline ou perfil não buscado:', profileErr.message);
          }
        }
      } catch (err) {
        console.error('[AuthContext] Erro ao restaurar sessão salva:', err);
      } finally {
        setIsInitializing(false);
      }
    };

    restoreSession();
  }, []);

  // Escuta respostas 401 (token expirado ou usuário inativo) para deslogar automaticamente
  useEffect(() => {
    api.setOnUnauthorized(() => {
      console.warn('[AuthContext] 401 Unauthorized recebido. Limpando sessão...');
      logout();
    });
  }, [logout]);

  // Realizar login
  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.auth.login(email, password);
      if (response && response.access_token) {
        api.setAuthToken(response.access_token);
        
        const userData = {
          ...(response.user || {}),
          email: response.user?.email || email,
          role: (response.user?.role || 'ENGINEER').toUpperCase(),
          token: response.access_token,
        };

        // Salvar criptografado no SecureStore
        await storage.setAuthSession(response.access_token, userData);

        setUser(userData);
        setActiveModule(userData.role === 'ADMIN' ? 'admin' : 'engineer');
        setIsLoggedIn(true);
        return true;
      } else {
        setError('Credenciais inválidas');
        return false;
      }
    } catch (err) {
      setError(err.message || 'Erro ao fazer login');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  // Atualizar dados locais do perfil
  const updateUserProfile = useCallback(async (newData) => {
    setUser((prev) => {
      const updated = { ...prev, ...newData };
      storage.setAuthSession(updated.token, updated).catch((e) => {
        console.warn('[AuthContext] Erro ao persistir perfil atualizado:', e);
      });
      return updated;
    });
  }, []);

  // Limpar erro
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const role = (user?.role || 'ENGINEER').toUpperCase();
  const isAdmin = role === 'ADMIN';
  const isEngineer = role === 'ENGINEER';

  const value = {
    isLoggedIn,
    isInitializing,
    user,
    role,
    isAdmin,
    isEngineer,
    activeModule,
    setActiveModule,
    loading,
    error,
    login,
    logout,
    updateUserProfile,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

