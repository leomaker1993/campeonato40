import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { ADMIN_PASSWORD, JUDGE_PASSWORD } from '../config';

export type UserRole = 'viewer' | 'judge' | 'admin';

interface AuthContextType {
  role: UserRole;
  isEditor: boolean;
  isAdmin: boolean;
  isJudge: boolean;
  login: (password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  role: 'viewer',
  isEditor: false,
  isAdmin: false,
  isJudge: false,
  login: () => false,
  logout: () => {},
});

const STORAGE_KEY = 'campeonato40_role';

function resolveRole(stored: string | null): UserRole {
  if (stored === 'admin' || stored === 'judge') return stored;
  if (stored === 'true') return 'admin';
  return 'viewer';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>(() => {
    return resolveRole(localStorage.getItem(STORAGE_KEY));
  });

  const login = useCallback((password: string) => {
    if (password === ADMIN_PASSWORD) {
      setRole('admin');
      localStorage.setItem(STORAGE_KEY, 'admin');
      return true;
    }
    if (password === JUDGE_PASSWORD) {
      setRole('judge');
      localStorage.setItem(STORAGE_KEY, 'judge');
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setRole('viewer');
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const isAdmin = role === 'admin';
  const isJudge = role === 'judge';
  const isEditor = isAdmin || isJudge;

  return (
    <AuthContext.Provider value={{ role, isEditor, isAdmin, isJudge, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
