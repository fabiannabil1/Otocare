import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Konfigurasi Axios global
axios.defaults.baseURL = '/api/v1';

interface UserData {
  id: string;
  name: string;
  phone: string;
  role: string;
  imageUrl?: string;
}

interface AuthContextType {
  user: UserData | null;
  token: string | null;
  login: (userData: UserData, token: string) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load token dari local storage
    const storedToken = localStorage.getItem('ottocare_token');
    const storedUser = localStorage.getItem('ottocare_user');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      // Set default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }
    
    setIsLoading(false);

    // Interceptor untuk auto logout jika token tidak valid/kadaluarsa (401)
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          logout();
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []);

  const login = (userData: UserData, newToken: string) => {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('ottocare_token', newToken);
    localStorage.setItem('ottocare_user', JSON.stringify(userData));
    // Set axios header for current and future requests
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('ottocare_token');
    localStorage.removeItem('ottocare_user');
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading }}>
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
