import { useState, useEffect } from 'react';
import { fetchNews } from '../api/models';

const MOCK_NEWS = [
  {
    id: "mock-1",
    title: "Demo Mode: Next-generation reasoning architectures revealed",
    source: "Learning Hub",
    time: "2 hours ago",
    thumbnail: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=400",
    link: "#"
  },
  {
    id: "mock-2",
    title: "How to stay updated with the latest AI model releases",
    source: "AI Explorer",
    time: "5 hours ago",
    thumbnail: "https://images.unsplash.com/photo-1620712943543-bcc4628c9757?auto=format&fit=crop&q=80&w=400",
    link: "#"
  }
];

export const useNews = (modelName) => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    let isMounted = true;
    
    const loadNews = async () => {
      setLoading(true);
      setError(null);
      setIsDemoMode(false);
      
      try {
        const data = await fetchNews(modelName);
        if (isMounted) {
          setNews(data);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message);
          // If key is missing or other API error, switch to demo mode with mocks
          setIsDemoMode(true);
          setNews(MOCK_NEWS.map(m => ({...m, title: `${modelName}`.includes('Demo') ? m.title : `${modelName}: ${m.title}`})));
          setLoading(false);
        }
      }
    };

    if (modelName) {
      loadNews();
    }

    return () => { isMounted = false; };
  }, [modelName]);

  return { news, loading, error, isDemoMode };
};
