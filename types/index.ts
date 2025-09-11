export interface DraggableWidget extends Widget {
  isDragging?: boolean;
}

// Widget Types
export interface Widget {
  id: string;
  type: 'table' | 'card' | 'chart' | 'performance' | 'websocket' | 'live';
  title: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  config: WidgetConfig;
  data?: any;
}

export interface WidgetConfig {
  apiEndpoint?: string;
  fields?: string[];
  refreshInterval?: number;
  symbol?: string;
  timeframe?: 'daily' | 'weekly' | 'monthly';
  chartType?: 'line' | 'candlestick';
   selectedFields?: string[]; 
  fieldFormats?: Record<string, string>; 
}

// API Types
export interface StockData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume?: number;
  marketCap?: number;
  lastUpdated?: number; 
  isLive?: boolean; 
}

export interface ApiResponse<T = any> {
  data: T | null;
  error?: string;
  loading: boolean;
}

// Dashboard Types
export interface DashboardLayout {
  widgets: Widget[];
  theme: 'light' | 'dark';
}
