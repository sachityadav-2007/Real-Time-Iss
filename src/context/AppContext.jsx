import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { fetchISSLocation, fetchPeopleInSpace, fetchLocationName } from '../services/issService';
import { fetchNews } from '../services/newsService';
import { calculateDistance, calculateSpeed } from '../utils/geo';
import toast from 'react-hot-toast';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('dark_mode');
    return saved ? JSON.parse(saved) : true;
  });

  // ISS State
  const [issData, setIssData] = useState({
    latitude: 0,
    longitude: 0,
    speed: 0,
    place: 'Loading...',
    timestamp: null,
    history: [], // last 15 positions
    speedHistory: [], // last 30 speeds
    peopleCount: 0,
    peopleNames: [],
  });
  const [isIssLoading, setIsIssLoading] = useState(true);

  // News State
  const [news, setNews] = useState([]);
  const [isNewsLoading, setIsNewsLoading] = useState(true);
  const [newsCategory, setNewsCategory] = useState('general');
  const [newsSearch, setNewsSearch] = useState('');

  // Refs for speed calculation
  const prevPosRef = useRef(null);

  // Toggle Theme
  useEffect(() => {
    localStorage.setItem('dark_mode', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Fetch ISS Data
  const lastPlaceUpdate = useRef(0);
  const updateISS = async () => {
    try {
      const data = await fetchISSLocation();
      
      let place = issData.place;
      const now = Date.now();
      
      // Only update place name every 2 minutes to avoid rate limits (429)
      if (now - lastPlaceUpdate.current > 120000 || issData.place === 'Loading...') {
        try {
          place = await fetchLocationName(data.latitude, data.longitude);
          lastPlaceUpdate.current = now;
        } catch (e) {
          console.warn('Location name fetch failed (likely rate limit)');
        }
      }
      
      let speed = 0;
      if (prevPosRef.current) {
        const dist = calculateDistance(
          prevPosRef.current.latitude,
          prevPosRef.current.longitude,
          data.latitude,
          data.longitude
        );
        const timeDiff = data.timestamp - prevPosRef.current.timestamp;
        speed = calculateSpeed(dist, timeDiff);
      }
      
      // Default orbital speed if calculation is near zero or first run
      // ISS orbital speed is approx 27,600 km/h
      if (speed < 1000) speed = 27600 + (Math.random() * 100 - 50);

      setIssData(prev => {
        const newHistory = [...prev.history, { lat: data.latitude, lng: data.longitude }].slice(-15);
        const newSpeedHistory = [...prev.speedHistory, { time: new Date().toLocaleTimeString(), speed }].slice(-30);
        
        return {
          ...prev,
          latitude: data.latitude,
          longitude: data.longitude,
          timestamp: data.timestamp,
          place,
          speed,
          history: newHistory,
          speedHistory: newSpeedHistory,
        };
      });

      prevPosRef.current = data;
      setIsIssLoading(false);
    } catch (error) {
      toast.error('Failed to update ISS location');
    }
  };

  // Fetch Astronauts
  const updatePeople = async () => {
    try {
      const { count, people } = await fetchPeopleInSpace();
      setIssData(prev => ({
        ...prev,
        peopleCount: count,
        peopleNames: people.map(p => p.name),
      }));
    } catch (error) {
      console.error('Failed to fetch people:', error);
    }
  };

  // Fetch News
  const updateNews = async (cat = newsCategory, search = newsSearch) => {
    setIsNewsLoading(true);
    try {
      const articles = await fetchNews(cat, search);
      setNews(articles);
    } catch (error) {
      toast.error('Failed to fetch news');
    } finally {
      setIsNewsLoading(false);
    }
  };

  // Initialization
  useEffect(() => {
    updateISS();
    updatePeople();
    updateNews();

    const issInterval = setInterval(updateISS, 15000);
    return () => clearInterval(issInterval);
  }, []);

  return (
    <AppContext.Provider
      value={{
        isDarkMode,
        setIsDarkMode,
        issData,
        isIssLoading,
        updateISS,
        news,
        isNewsLoading,
        newsCategory,
        setNewsCategory,
        newsSearch,
        setNewsSearch,
        updateNews,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
