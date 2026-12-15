import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
  UNAUTHORIZED_EVENT,
} from '../api/axios';
import {
  clearStoredAuth,
  loginUser,
  registerUser,
} from '../api/auth';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(AUTH_TOKEN_KEY));
  const [user, setUser] = useState(() => readStoredUser());
  const [isLoading, setIsLoading] = useState(false);

  const persistAuth = useCallback((nextToken, nextUser) => {
    localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, [logout]);

  const login = useCallback(
    async ({ username, password }) => {
      setIsLoading(true);
      try {
        const data = await loginUser({ username, password });
        // Django login returns: { message, token, username }
        const normalizedUser = {
          id: data.user?.id ?? null,
          username: data.username || data.user?.username || username,
          email: data.user?.email ?? '',
        };
        persistAuth(data.token, normalizedUser);
        return data;
      } finally {
        setIsLoading(false);
      }
    },
    [persistAuth]
  );

  const register = useCallback(
    async ({ username, email, password }) => {
      setIsLoading(true);
      try {
        const data = await registerUser({ username, email, password });
        // Django register returns: { message, token, user: { id, username, email } }
        const normalizedUser = {
          id: data.user?.id ?? null,
          username: data.user?.username || username,
          email: data.user?.email || email,
        };
        persistAuth(data.token, normalizedUser);
        return data;
      } finally {
        setIsLoading(false);
      }
    },
    [persistAuth]
  );

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token && user),
    isLoading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
