import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize and verify user auth state on load
  useEffect(() => {
    const initializeAuth = async () => {
      const storedUserInfo = localStorage.getItem('userInfo');
      if (storedUserInfo) {
        try {
          // Parse token & fetch fresh user details
          const parsed = JSON.parse(storedUserInfo);
          if (parsed && parsed.token) {
            const response = await api.get('/auth/me');
            setUser({ ...response.data, token: parsed.token });
          }
        } catch (err) {
          console.error('Session restoration failed:', err.message);
          // Token expired or invalid
          localStorage.removeItem('userInfo');
          setUser(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Register action
  const register = async (name, email, password, profilePicture) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/register', {
        name,
        email,
        password,
        profilePicture,
      });

      setUser(response.data);
      localStorage.setItem('userInfo', JSON.stringify(response.data));
      setLoading(false);
      return true;
    } catch (err) {
      console.error('Registration error:', err.response?.data?.message || err.message);
      setError(err.response?.data?.message || 'Registration failed');
      setLoading(false);
      return false;
    }
  };

  // Login action
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/login', { email, password });
      setUser(response.data);
      localStorage.setItem('userInfo', JSON.stringify(response.data));
      setLoading(false);
      return true;
    } catch (err) {
      console.error('Login error:', err.response?.data?.message || err.message);
      setError(err.response?.data?.message || 'Invalid email or password');
      setLoading(false);
      return false;
    }
  };

  // Logout action
  const logout = () => {
    localStorage.removeItem('userInfo');
    setUser(null);
  };

  const clearError = () => {
    setError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        register,
        login,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
