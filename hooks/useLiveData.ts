import { useState, useEffect, useRef } from 'react';

interface UseLiveDataProps {
  apiEndpoint: string;
  refreshInterval: number;
  enabled?: boolean;
}

interface CachedData {
  data: any;
  timestamp: number;
  endpoint: string;
}

export const useLiveData = ({ apiEndpoint, refreshInterval, enabled = true }: UseLiveDataProps) => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Cache key for localStorage
  const cacheKey = `widget_cache_${btoa(apiEndpoint)}`;

  // Load cached data on mount
  useEffect(() => {
    const cachedData = loadFromCache();
    if (cachedData) {
      setData(cachedData.data);
      setLastUpdated(new Date(cachedData.timestamp));
    }
  }, [apiEndpoint]);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load data from cache
  const loadFromCache = (): CachedData | null => {
    try {
      const cached = localStorage.getItem(cacheKey);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  };

  // Save data to cache
  const saveToCache = (data: any) => {
    try {
      const cacheData: CachedData = {
        data,
        timestamp: Date.now(),
        endpoint: apiEndpoint
      };
      localStorage.setItem(cacheKey, JSON.stringify(cacheData));
    } catch (error) {
      console.warn('Failed to cache data:', error);
    }
  };

  // Fetch data from API
  const fetchData = async () => {
    if (!isOnline) {
      console.log('📡 Offline - using cached data');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log('🔄 Fetching live data from:', apiEndpoint);
      
      const response = await fetch('/api/test-endpoint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: apiEndpoint }),
      });

      const result = await response.json();

      if (result.success) {
        setData(result.data);
        setLastUpdated(new Date());
        saveToCache(result.data);
        console.log('✅ Live data updated and cached');
      } else {
        throw new Error(result.error || 'API request failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.warn('❌ API request failed, using cached data:', errorMessage);
      
      // Fall back to cached data if API fails
      const cachedData = loadFromCache();
      if (cachedData && !data) {
        setData(cachedData.data);
        setLastUpdated(new Date(cachedData.timestamp));
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Set up polling interval
  useEffect(() => {
    if (!enabled) return;

    // Initial fetch
    fetchData();

    // Set up interval for live updates
    intervalRef.current = setInterval(() => {
      if (isOnline) {
        fetchData();
      }
    }, refreshInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [apiEndpoint, refreshInterval, enabled, isOnline]);


  const refresh = () => {
    fetchData();
  };

  return {
    data,
    isLoading,
    error,
    isOnline,
    lastUpdated,
    refresh,
    isCached: !isOnline || Boolean(error)
  };
};
