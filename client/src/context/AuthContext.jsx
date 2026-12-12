import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import api, { setCsrfToken } from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(isAdminRoute);

  const loadCurrentAdmin = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/auth/me');
      if (data.csrfToken) setCsrfToken(data.csrfToken);
      setAdmin(data.admin);
    } catch {
      setCsrfToken('');
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdminRoute && !admin) {
      loadCurrentAdmin();
    } else if (!isAdminRoute) {
      setLoading(false);
    }
  }, [isAdminRoute, admin, loadCurrentAdmin]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.csrfToken) setCsrfToken(data.csrfToken);
    setAdmin(data.admin);
    return data.admin;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Proceed with local sign-out regardless of network state
    } finally {
      setCsrfToken('');
      setAdmin(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        loading,
        isAuthenticated: Boolean(admin),
        login,
        logout,
        refreshAdmin: loadCurrentAdmin,
        setAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
