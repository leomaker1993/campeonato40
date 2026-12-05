import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { EDITOR_PASSWORD } from '../config';

interface AuthContextType {
  isEditor: boolean;
  login: (password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  isEditor: false,
  login: () => false,
  logout: () => {},
});

const STORAGE_KEY = 'campeonato40_editor';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isEditor, setIsEditor] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  });

  const login = useCallback((password: string) => {
    if (password === EDITOR_PASSWORD) {
      setIsEditor(true);
      localStorage.setItem(STORAGE_KEY, 'true');
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setIsEditor(false);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ isEditor, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
