import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { authAPI } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  role: 'Learner' | 'Admin' | null;
  login: (email: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  register: (userData: any) => Promise<{ success: boolean; message?: string }>;
  quickDemoLogin: (role: 'Learner' | 'Admin') => Promise<boolean>;
  logout: () => void;
  reloadProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('skillsphere_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('skillsphere_token');
      if (storedToken) {
        try {
          const res = await authAPI.getProfile();
          if (res.data.success && res.data.user) {
            setUser(res.data.user);
          } else {
            handleLogout();
          }
        } catch {
          handleLogout();
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const handleLoginSuccess = (jwtToken: string, userData: User) => {
    setToken(jwtToken);
    setUser(userData);
    localStorage.setItem('skillsphere_token', jwtToken);
    localStorage.setItem('skillsphere_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('skillsphere_token');
    localStorage.removeItem('skillsphere_user');
  };

  const login = async (email: string, pass: string) => {
    try {
      const res = await authAPI.login({ email, password: pass });
      if (res.data.success && res.data.token && res.data.user) {
        handleLoginSuccess(res.data.token, res.data.user);
        return { success: true };
      }
      return { success: false, message: res.data.message || 'Login failed' };
    } catch (err: any) {
      return { success: false, message: err.response?.data?.message || 'Login failed. Please check credentials.' };
    }
  };

  const register = async (userData: any) => {
    try {
      const res = await authAPI.register(userData);
      if (res.data.success && res.data.token && res.data.user) {
        handleLoginSuccess(res.data.token, res.data.user);
        return { success: true };
      }
      return { success: false, message: res.data.message || 'Registration failed' };
    } catch (err: any) {
      return { success: false, message: err.response?.data?.message || 'Registration failed.' };
    }
  };

  const quickDemoLogin = async (targetRole: 'Learner' | 'Admin') => {
    const email = targetRole === 'Learner' ? 'learner@skillsphere.ai' : 'admin@skillsphere.ai';
    const pass = targetRole === 'Learner' ? 'Learner123' : 'Admin123';
    const result = await login(email, pass);
    return result.success;
  };

  const reloadProfile = async () => {
    try {
      const res = await authAPI.getProfile();
      if (res.data.success && res.data.user) {
        setUser(res.data.user);
      }
    } catch (err) {
      console.error('Failed to reload profile', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        role: user ? user.role : null,
        login,
        register,
        quickDemoLogin,
        logout: handleLogout,
        reloadProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
