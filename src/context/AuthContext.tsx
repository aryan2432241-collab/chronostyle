import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import {
  localGetSession,
  localSetSession,
  localLogin,
  localRegister,
  localGoogleLogin,
  subscribeStore,
} from '../services/localStore';

interface AuthContextType {
  user: User | null;
  uid: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  isLoading: boolean;
  isAdmin: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => localGetSession());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return subscribeStore((collection) => {
      if (!collection || collection === 'session') {
        setUser(localGetSession());
      }
    });
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const loggedIn = localLogin(email, password);
      setUser(loggedIn);
    } catch (err: any) {
      const msg = err?.message || 'Failed to login.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const loggedIn = localGoogleLogin();
      setUser(loggedIn);
    } catch (err: any) {
      const msg = err?.message || 'Failed to sign in with Google.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const created = localRegister(email, password, name);
      setUser(created);
    } catch (err: any) {
      const msg = err?.message || 'Failed to register.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    setIsLoading(true);
    setError(null);
    try {
      if (!email || !email.includes('@')) {
        throw new Error('Please enter a valid email address.');
      }
      // Frontend-only mode: simulated confirmation
      await new Promise(resolve => setTimeout(resolve, 300));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    localSetSession(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        uid: user?.id || null,
        login,
        register,
        logout,
        resetPassword,
        loginWithGoogle,
        isLoading,
        isAdmin: user?.role === 'admin',
        error,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
