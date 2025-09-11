import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Widget, StockData } from '@/types';
import { generateId } from '@/lib/utils';

interface DashboardState {
  widgets: Widget[];
  theme: 'light' | 'dark';
  stockData: Record<string, StockData>;
  addWidget: (widget: Omit<Widget, 'id'>) => void;
  removeWidget: (id: string) => void;
  updateWidget: (id: string, updates: Partial<Widget>) => void;
  reorderWidgets: (widgets: Widget[]) => void;
  toggleTheme: () => void;
  getStockData: (symbol: string) => StockData | undefined;
  updateStockData: (symbol: string, data: StockData) => void;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      widgets: [],
      theme: 'dark',
      stockData: {},

      addWidget: (widgetData) =>
        set((state) => ({
          widgets: [
            ...state.widgets,
            {
              ...widgetData,
              id: generateId(),
            },
          ],
        })),

      removeWidget: (id: string) => {
        console.log('🗑️ Trying to remove widget with ID:', id);
        const currentWidgets = get().widgets;
        console.log('📝 Current widgets:', currentWidgets.map(w => ({ id: w.id, title: w.title })));

        set((state) => ({
          widgets: state.widgets.filter((widget) => widget.id !== id),
        }));

        const newWidgets = get().widgets;
        console.log('📝 Widgets after removal:', newWidgets.map(w => ({ id: w.id, title: w.title })));
      },

      updateWidget: (id, updates) =>
        set((state) => ({
          widgets: state.widgets.map((widget) =>
            widget.id === id ? { ...widget, ...updates } : widget
          ),
        })),

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'light' ? 'dark' : 'light',
        })),

      getStockData: (symbol) => get().stockData[symbol],

      updateStockData: (symbol, data) =>
        set((state) => ({
          stockData: {
            ...state.stockData,
            [symbol]: data,
          },
        })),
      reorderWidgets: (widgets) =>
        set(() => ({
          widgets,
        })),
    }),
    {
      name: 'dashboard-storage',
    }
  )
);
