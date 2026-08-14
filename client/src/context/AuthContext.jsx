import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('cv_token') || null);
  const [focusSettings, setFocusSettings] = useState({
    hide_shorts: true,
    hide_recommended_videos: true,
    hide_home_feed: false,
    hide_comments: true,
    disable_autoplay: true,
    hide_endscreen: true,
    hide_trending: true,
    hide_related: true
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await API.get('/auth/me');
        if (response.data.success) {
          setUser(response.data.data.user);
          if (response.data.data.focusSettings) {
            setFocusSettings(response.data.data.focusSettings);
          }
        }
      } catch (error) {
        console.error('Session restoration failed:', error);
        logout();
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    if (res.data.success) {
      const { token: newToken, user: userData, focusSettings: settings } = res.data.data;
      localStorage.setItem('cv_token', newToken);
      setToken(newToken);
      setUser(userData);
      if (settings) setFocusSettings(settings);
      return userData;
    }
  };

  const register = async (name, email, password) => {
    const res = await API.post('/auth/register', { name, email, password });
    if (res.data.success) {
      const { token: newToken, user: userData, focusSettings: settings } = res.data.data;
      localStorage.setItem('cv_token', newToken);
      setToken(newToken);
      setUser(userData);
      if (settings) setFocusSettings(settings);
      return userData;
    }
  };

  const logout = () => {
    localStorage.removeItem('cv_token');
    setToken(null);
    setUser(null);
  };

  const updateFocusSettings = async (newSettings) => {
    try {
      const res = await API.put('/settings/focus', newSettings);
      if (res.data.success) {
        setFocusSettings(res.data.data.settings);
        return res.data.data.settings;
      }
    } catch (error) {
      console.error('Failed to update focus settings:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      focusSettings,
      setFocusSettings,
      loading,
      login,
      register,
      logout,
      updateFocusSettings,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
