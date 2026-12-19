import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import * as api from '../api/auth';
import type { Credentials } from '../api/auth';
import { setUnauthorizedHandler } from '../api/client';

interface Auth {
  status: 'loading' | 'ready' | 'error';
  username: string | null;
  reload: () => Promise<void>;
  login: (credentials: Credentials) => Promise<void>;
  register: (credentials: Credentials) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<Auth | null>(null);

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth needs an AuthProvider');
  return auth;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Auth['status']>('loading');
  const [username, setUsername] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setStatus('loading');
    try {
      setUsername(await api.getUsername());
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setUsername(null));
    void reload();
  }, [reload]);

  const value = useMemo<Auth>(() => {
    const login = async (credentials: Credentials) => {
      await api.login(credentials);
      setUsername(await api.getUsername());
    };
    return {
      status,
      username,
      reload,
      login,
      register: async (credentials) => {
        await api.register(credentials);
        await login(credentials);
      },
      logout: async () => {
        await api.logout();
        setUsername(null);
      },
    };
  }, [status, username, reload]);

  return <AuthContext value={value}>{children}</AuthContext>;
}
