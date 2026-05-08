import axios from 'axios';

const NEWS_API_KEY = import.meta.env.VITE_NEWS_API_KEY;
const NEWS_BASE_URL = 'https://newsapi.org/v2';

// Cache configuration
const CACHE_KEY = 'news_cache';
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

export const fetchNews = async (category = 'general', searchQuery = '') => {
  // Check cache first
  const cachedData = localStorage.getItem(CACHE_KEY);
  if (cachedData) {
    const { data, timestamp, cachedCategory, cachedSearch } = JSON.parse(cachedData);
    if (
      Date.now() - timestamp < CACHE_DURATION &&
      cachedCategory === category &&
      cachedSearch === searchQuery
    ) {
      return data;
    }
  }

  try {
    const endpoint = searchQuery ? '/everything' : '/top-headlines';
    const params = {
      apiKey: NEWS_API_KEY,
      language: 'en',
      pageSize: 20,
    };

    if (searchQuery) {
      params.q = searchQuery;
    } else {
      params.category = category;
      params.country = 'us';
    }

    const response = await axios.get(`${NEWS_BASE_URL}${endpoint}`, { params });
    const articles = response.data.articles;

    // Update cache
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        data: articles,
        timestamp: Date.now(),
        cachedCategory: category,
        cachedSearch: searchQuery,
      })
    );

    return articles;
  } catch (error) {
    console.error('Error fetching news:', error);
    // If API fails, try to return cached data even if expired
    if (cachedData) {
      return JSON.parse(cachedData).data;
    }
    throw error;
  }
};
