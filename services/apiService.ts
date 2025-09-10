import axios from 'axios';
import { StockData, ApiResponse } from '@/types';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
  priority: 'high' | 'medium' | 'low';
}

class SmartCache<T> {
  private cache = new Map<string, CacheEntry<T>>();
  private maxSize = 100; 

  set(key: string, data: T, ttl: number = 30000, priority: 'high' | 'medium' | 'low' = 'medium') {
    if (this.cache.size >= this.maxSize) {
      this.cleanup();
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
      priority,
    });
  }

  get(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  private cleanup() {
    for (const [key, entry] of this.cache.entries()) {
      if (Date.now() - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
    if (this.cache.size >= this.maxSize) {
      for (const [key, entry] of this.cache.entries()) {
        if (entry.priority === 'low') {
          this.cache.delete(key);
          if (this.cache.size < this.maxSize) break;
        }
      }
    }
  }
}

class ApiService {
  private apiKey: string;
  private baseURL: string;
  private cache = new SmartCache<any>();

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY || '';
    this.baseURL = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_BASE_URL || '';
  }
  private async smartFetch<T>(
    endpoint: string,
    params: Record<string, string>,
    cacheKey: string,
    ttl: number = 30000,
    priority: 'high' | 'medium' | 'low' = 'medium'
  ): Promise<ApiResponse<T>> {
    try {
      const cached = this.cache.get(cacheKey);
      if (cached) {
        return { data: cached, loading: false };
      }
      const response = await axios.get(this.baseURL, {
        params: {
          ...params,
          apikey: this.apiKey,
        },
        timeout: 10000,
      });
      const transformedData = this.transformResponse(response.data, params.function);
      this.cache.set(cacheKey, transformedData, ttl, priority);

      return { data: transformedData, loading: false };

    } catch (error: any) {
      console.error(`API Error for ${cacheKey}:`, error);
      const staleData = this.cache.get(`stale_${cacheKey}`);
      if (staleData) {
        return { data: staleData, loading: false, error: 'Using cached data - API unavailable' };
      }

      return {
        data: null,
        error: error.response?.data?.message || 'Network error - please try again',
        loading: false,
      };
    }
  }
  private transformResponse(data: any, functionType: string): any {
    switch (functionType) {
      case 'GLOBAL_QUOTE':
        const quote = data?.['Global Quote'];
        if (!quote) return null;
        
        return {
          symbol: quote['01. symbol'],
          price: parseFloat(quote['05. price']),
          change: parseFloat(quote['09. change']),
          changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
          volume: parseInt(quote['06. volume']),
          lastUpdated: Date.now(),
        };

      case 'TOP_GAINERS_LOSERS':
        return data?.top_gainers?.slice(0, 10).map((item: any) => ({
          symbol: item.ticker,
          price: parseFloat(item.price),
          change: parseFloat(item.change_amount),
          changePercent: parseFloat(item.change_percentage.replace('%', '')),
          lastUpdated: Date.now(),
        })) || [];

      default:
        return data;
    }
  }

  async getStockQuote(symbol: string): Promise<ApiResponse<StockData>> {
    return this.smartFetch<StockData>(
      '',
      {
        function: 'GLOBAL_QUOTE',
        symbol: symbol.toUpperCase(),
      },
      `quote_${symbol}`,
      15000, 
      'high'
    );
  }

  async getMarketMovers(): Promise<ApiResponse<StockData[]>> {
    return this.smartFetch<StockData[]>(
      '',
      {
        function: 'TOP_GAINERS_LOSERS',
      },
      'market_movers',
      60000, 
      'medium'
    );
  }

  async searchSymbols(query: string): Promise<ApiResponse<any[]>> {
    return this.smartFetch<any[]>(
      '',
      {
        function: 'SYMBOL_SEARCH',
        keywords: query,
      },
      `search_${query}`,
      600000, 
      'low'
    );
  }

  prefetchRelatedStocks(symbols: string[]) {
    symbols.forEach(symbol => {
      this.getStockQuote(symbol).catch(() => {
      });
    });
  }
}
export const apiService = new ApiService();
