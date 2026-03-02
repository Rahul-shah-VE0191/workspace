import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, AuthTokens, LoginCredentials, RegisterData, LoginResponse } from '@/types';
import { authService } from '@services/auth.service';
import { storageService } from '@services/storage.service';
import { STORAGE_KEYS } from '@config/constants';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  useEffect(() => {
    // Check for existing session on mount
    const initAuth = async () => {
      try {
        const storedUser = storageService.get<User>(STORAGE_KEYS.USER);
        const accessToken = storageService.get<string>(STORAGE_KEYS.ACCESS_TOKEN);

        if (storedUser && accessToken) {
          setUser(storedUser);
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response: LoginResponse = await authService.login(credentials);
      
      storageService.set(STORAGE_KEYS.USER, response.user);
      storageService.set(STORAGE_KEYS.ACCESS_TOKEN, response.tokens.accessToken);
      storageService.set(STORAGE_KEYS.REFRESH_TOKEN, response.tokens.refreshToken);
      
      setUser(response.user);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    setIsLoading(true);
    try {
      const response: LoginResponse = await authService.register(data);
      
      storageService.set(STORAGE_KEYS.USER, response.user);
      storageService.set(STORAGE_KEYS.ACCESS_TOKEN, response.tokens.accessToken);
      storageService.set(STORAGE_KEYS.REFRESH_TOKEN, response.tokens.refreshToken);
      
      setUser(response.user);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    storageService.remove(STORAGE_KEYS.USER);
    storageService.remove(STORAGE_KEYS.ACCESS_TOKEN);
    storageService.remove(STORAGE_KEYS.REFRESH_TOKEN);
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedUser: User) => {
    storageService.set(STORAGE_KEYS.USER, updatedUser);
    setUser(updatedUser);
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
};

export { AuthContext };
