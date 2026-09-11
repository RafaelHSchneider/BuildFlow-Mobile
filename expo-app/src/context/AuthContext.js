import React, { createContext, useState, useCallback, useEffect } from 'react';
import * as api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Realizar login
  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.auth.login(email, password);
      if (response && response.access_token) {
        // Armazenar token globalmente
        api.setAuthToken(response.access_token);
        
        // Armazenar usuário (opcional - pode vir do token ou fazer outra requisição)
        setUser({
          email,
          token: response.access_token,
        });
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

  // Realizar logout
  const logout = useCallback(() => {
    api.clearAuthToken();
    setUser(null);
    setIsLoggedIn(false);
    setError(null);
  }, []);

  // Limpar erro
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    isLoggedIn,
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
