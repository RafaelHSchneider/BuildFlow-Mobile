import React, { createContext, useState, useCallback, useEffect } from 'react';
import * as api from '../services/api';
import { storage } from '../services';
import { clearLocalDatabase } from '../database';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [user, setUser] = useState(null);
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
          setUser(session.user || { token: session.token });
          setIsLoggedIn(true);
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
        // Armazenar token globalmente na API
        api.setAuthToken(response.access_token);
        
        const userData = {
          email,
          token: response.access_token,
        };

        // Salvar criptografado no SecureStore
        await storage.setAuthSession(response.access_token, userData);

        setUser(userData);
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

  // Limpar erro
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    isLoggedIn,
    isInitializing,
    user,
    loading,
    error,
    login,
    logout,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

