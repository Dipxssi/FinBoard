import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist } from 'zustand/middleware';
import { Widget, DashboardLayout, StockData } from '@/types';

interface DashboardStore {
  widgets: Widget[];
  theme: 'light' | 'dark';
  stockData: Record<string, StockData>; 
  isLoading: boolean;
  addWidget: (widget: Widget) => void;
  removeWidget: (widgetId: string) => void;
  updateWidget: (widgetId: string, updates: Partial<Widget>) => void;
  moveWidget: (widgetId: string, position: { x: number; y: number }) => void;
  updateStockData: (symbol: string, data: StockData) => void;
  getStockData: (symbol: string) => StockData | null;
  toggleTheme: () => void;
  setLoading: (loading: boolean) => void;
}

export const useDashboardStore = create<DashboardStore>()(
  persist(
    immer((set, get) => ({
      
      widgets: [],
      theme: 'light',
      stockData: {},
      isLoading: false,

      addWidget: (widget) => set((state) => {
        state.widgets.push(widget);
      }),

      removeWidget: (widgetId) => set((state) => {
        state.widgets = state.widgets.filter(w => w.id !== widgetId);
      }),

      updateWidget: (widgetId, updates) => set((state) => {
        const widget = state.widgets.find(w => w.id === widgetId);
        if (widget) {
          Object.assign(widget, updates);
        }
      }),

      moveWidget: (widgetId, position) => set((state) => {
        const widget = state.widgets.find(w => w.id === widgetId);
        if (widget) {
          widget.position = position;
        }
      }),

      
      updateStockData: (symbol, data) => set((state) => {
        state.stockData[symbol] = {
          ...data,
          lastUpdated: Date.now(), // Track when data was last updated
        };
      }),

      getStockData: (symbol) => {
        const data = get().stockData[symbol];
        if (!data) return null;

        if (Date.now() - (data.lastUpdated || 0) < 30000) {
          return data;
        }
        return null;
      },

      toggleTheme: () => set((state) => {
        state.theme = state.theme === 'light' ? 'dark' : 'light';
        
        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark');
        }
      }),

      setLoading: (loading) => set((state) => {
        state.isLoading = loading;
      }),
    })),
    {
      name: 'finboard-dashboard',
      partialize: (state) => ({
        widgets: state.widgets,
        theme: state.theme,
      }),
    }
  )
);
