import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Wallet } from '../types';

interface AuthContextType {
  user: User | null;
  wallet: Wallet | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string, twoFactorCode?: string) => Promise<boolean>;
  googleLogin: (email: string, fullName: string, uid: string) => Promise<boolean>;
  register: (email: string, password: string, fullName: string, referralCode?: string) => Promise<boolean>;
  logout: () => void;
  refreshUserData: () => Promise<void>;
  error: string | null;
  setError: (err: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() => localStorage.getItem('zeikron_access_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCurrentUser = async (token: string) => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setWallet(data.wallet);
      } else {
        // Token expired or invalid
        localStorage.removeItem('zeikron_access_token');
        setAccessToken(null);
        setUser(null);
        setWallet(null);
      }
    } catch (err) {
      console.error('Failed to fetch user:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchCurrentUser(accessToken);
    } else {
      setIsLoading(false);
    }
  }, [accessToken]);

  const refreshUserData = async () => {
    if (accessToken) {
      await fetchCurrentUser(accessToken);
    }
  };

  const login = async (email: string, password: string, twoFactorCode?: string): Promise<boolean> => {
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, twoFactorCode }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login failed');
        return false;
      }

      if (data.requires2FA) {
        setError('2FA code required to complete login.');
        return false;
      }

      localStorage.setItem('zeikron_access_token', data.accessToken);
      setAccessToken(data.accessToken);
      setUser(data.user);
      await refreshUserData();
      return true;
    } catch (err) {
      setError('Network connection error. Please try again.');
      return false;
    }
  };

  const googleLogin = async (email: string, fullName: string, uid: string): Promise<boolean> => {
    setError(null);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, fullName, uid }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Google login failed');
        return false;
      }

      localStorage.setItem('zeikron_access_token', data.accessToken);
      setAccessToken(data.accessToken);
      setUser(data.user);
      await refreshUserData();
      return true;
    } catch (err) {
      setError('Network connection error. Please try again.');
      return false;
    }
  };

  const register = async (email: string, password: string, fullName: string, referralCode?: string): Promise<boolean> => {
    setError(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, fullName, referralCode }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Registration failed');
        return false;
      }

      localStorage.setItem('zeikron_access_token', data.accessToken);
      setAccessToken(data.accessToken);
      setUser(data.user);
      await refreshUserData();
      return true;
    } catch (err) {
      setError('Network connection error.');
      return false;
    }
  };


  const logout = () => {
    localStorage.removeItem('zeikron_access_token');
    setAccessToken(null);
    setUser(null);
    setWallet(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        wallet,
        accessToken,
        isLoading,
        login,
        googleLogin,
        register,
        logout,
        refreshUserData,
        error,
        setError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
