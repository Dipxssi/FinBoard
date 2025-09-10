'use client';

import { useState, useEffect } from 'react';
import { LineChartWidget } from '@/components/widgets/charts/LineChartWidget';
import { EnhancedStockCard } from '@/components/widgets/cards/EnhancedStockCard';
import { PerformanceWidget } from '@/components/widgets/performance/PerformanceWidget';
import { useDashboardStore } from '@/store/dashboardStore';

export default function AdvancedWidgetsPage() {
  const { theme, toggleTheme } = useDashboardStore();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-white">Loading Advanced Widgets...</div>
    </div>;
  }

  const sampleMetrics = [
    {
      label: 'Portfolio Value',
      value: 125420.50,
      change: 3250.30,
      changePercent: 2.65,
      format: 'currency' as const
    },
    {
      label: 'Day P&L',
      value: -840.25,
      change: -320.15,
      changePercent: -1.45,
      format: 'currency' as const
    },
    {
      label: 'Win Rate',
      value: 68.5,
      change: 3.2,
      changePercent: 4.9,
      format: 'percent' as const
    }
  ];

  return (
    <div className={`min-h-screen p-8 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <h1 className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            🚀 Advanced Widgets Gallery
          </h1>
          <button
            onClick={toggleTheme}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors"
          >
            Toggle Theme
          </button>
        </div>

        {/* Stock Cards Grid */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">📊 Enhanced Stock Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <EnhancedStockCard symbol="AAPL" />
            <EnhancedStockCard symbol="GOOGL" />
            <EnhancedStockCard symbol="MSFT" />
            <EnhancedStockCard symbol="TSLA" />
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <LineChartWidget symbol="AAPL" title="Apple Inc. (AAPL)" />
          <LineChartWidget symbol="TSLA" title="Tesla Inc. (TSLA)" />
        </div>

        {/* Performance Widgets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PerformanceWidget 
            title="Portfolio Performance" 
            metrics={sampleMetrics} 
          />
          <PerformanceWidget 
            title="Trading Metrics" 
            metrics={[
              {
                label: 'Total Trades',
                value: 247,
                change: 12,
                changePercent: 5.1,
                format: 'number'
              },
              {
                label: 'Avg. Return',
                value: 2.8,
                change: 0.3,
                changePercent: 12.0,
                format: 'percent'
              }
            ]} 
          />
        </div>
      </div>
    </div>
  );
}
