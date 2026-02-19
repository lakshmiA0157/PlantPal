'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/lib/auth';
import { loginUser, registerUser, logoutUser, getSession, getUsers } from '@/lib/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: typeof loginUser;
  register: typeof registerUser;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Initialize users if not present
    if (!localStorage.getItem('users')) {
      localStorage.setItem('users', '[]');
    }

    const session = getSession();
    if (session) {
      setUser(session);
    }
    setLoading(false);
  }, []);

  const logout = () => {
    logoutUser();
    setUser(null);
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login: loginUser, register: registerUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
