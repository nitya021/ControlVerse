import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../services/api';
import { useAuth } from './AuthContext';

const InterestsContext = createContext();

export const InterestsProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [userInterests, setUserInterests] = useState([]);
  const [activeTopicId, setActiveTopicId] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchInterests = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await API.get('/interests');
      if (res.data.success) {
        setUserInterests(res.data.data.interests || []);
      }
    } catch (error) {
      console.error('Failed to fetch user learning interests:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchInterests();
    } else {
      setUserInterests([]);
      setActiveTopicId(null);
    }
  }, [isAuthenticated, fetchInterests]);

  const removeInterest = async (interestId) => {
    try {
      const res = await API.delete(`/interests/${interestId}`);
      if (res.data.success) {
        setUserInterests(res.data.data.interests || []);
        // Reset active filter if deleted interest was currently filtered
        const deleted = userInterests.find(i => i.interest_id === interestId);
        if (deleted && deleted.topic_id === activeTopicId) {
          setActiveTopicId(null);
        }
      }
    } catch (error) {
      console.error('Failed to delete interest:', error);
    }
  };

  const updateInterestsList = (newInterests) => {
    setUserInterests(newInterests);
  };

  return (
    <InterestsContext.Provider value={{
      userInterests,
      activeTopicId,
      setActiveTopicId,
      loading,
      fetchInterests,
      removeInterest,
      updateInterestsList
    }}>
      {children}
    </InterestsContext.Provider>
  );
};

export const useInterests = () => useContext(InterestsContext);
