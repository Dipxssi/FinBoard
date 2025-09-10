import { useEffect, useState } from 'react';
import { useDashboardStore } from '@/store/dashboardStore';
import { apiService } from '@/services/apiService';
import { StockData } from '@/types';

interface UseSmartStockDataReturn {
  data: StockData | null;
  isLoading: boolean;
  error: string | null;
  isLive: boolean;
  lastUpdated: number | null;
}

export const useSmartStockData = (symbol: string): UseSmartStockDataReturn => {
  const { getStockData, updateStockData } = useDashboardStore();
  
  const [data, setData] = useState<StockData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [isClient, setIsClient] = useState(false); // ✅ Fix hydration

  // ✅ Only run on client to prevent hydration mismatch
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Layer 1: Get cached data immediately (only on client)
  useEffect(() => {
    if (!isClient) return; // ✅ Prevent server/client mismatch
    
    const cachedData = getStockData(symbol);
    if (cachedData) {
      setData(cachedData);
      setError(null);
    } else {
      setIsLoading(true);
    }
  }, [symbol, getStockData, isClient]);

  // Layer 2 & 3: Fetch data from API
  useEffect(() => {
    if (!isClient) return; // ✅ Only run on client
    
    let mounted = true;
    
    const fetchStockData = async () => {
      try {
        setError(null);
        const response = await apiService.getStockQuote(symbol);
        
        if (!mounted) return;
        
        if (response.error) {
          setError(response.error);
          setIsLoading(false);
          return;
        }
        
        if (response.data) {
          const stockData: StockData = {
            ...response.data,
            isLive: false,
            lastUpdated: Date.now(),
          };
          
          setData(stockData);
          updateStockData(symbol, stockData);
          setError(null);
        }
        
        setIsLoading(false);
        
      } catch (err) {
        if (!mounted) return;
        setError('Failed to fetch stock data');
        setIsLoading(false);
      }
    };

    // Only fetch if we don't have recent cached data
    const cachedData = getStockData(symbol);
    if (!cachedData) {
      fetchStockData();
    } else {
      setIsLoading(false);
    }

    // Set up refresh interval (every 30 seconds)
    const interval = setInterval(() => {
      if (mounted) {
        fetchStockData();
      }
    }, 30000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [symbol, getStockData, updateStockData, isClient]);

  // ✅ Don't return data until client is ready
  return {
    data: isClient ? data : null,
    isLoading: isClient ? isLoading : true,
    error: isClient ? error : null,
    isLive: isClient ? isLive : false,
    lastUpdated: isClient && data ? data.lastUpdated || null : null,
  };
};

// Helper function to get related stocks
function getRelatedStocks(symbol: string): string[] {
  const stockRelations: Record<string, string[]> = {
    'AAPL': ['MSFT', 'GOOGL'],
    'MSFT': ['AAPL', 'GOOGL'],
    'GOOGL': ['AAPL', 'MSFT'],
    'TSLA': ['RIVN', 'LCID'],
  };
 
  return stockRelations[symbol]?.slice(0, 2) || [];
}
