'use client';

import { useState, useEffect } from 'react';
import { TableWidget } from '@/components/widgets/table/TableWidget';
import { useDashboardStore } from '@/store/dashboardStore';
import { apiService } from '@/services/apiService';

export default function WidgetTestPage() {
  const { theme, toggleTheme } = useDashboardStore();
  const [isClient, setIsClient] = useState(false);

  // Sample stock symbols for testing
  const testSymbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'AMD', 'INTC', 'CRM'];

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className="min-h-screen p-8 bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Loading Widget Tests...</div>
      </div>
    );
  }
  const testAPI = async () => {
    console.log('🧪 Testing API directly...');
    try {
      const response = await apiService.getStockQuote('AAPL');
      console.log('✅ API Response:', response);
    } catch (error) {
      console.error('❌ API Error:', error);
    }
  };
  return (
    <div className={`min-h-screen p-8 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            🎨 Widget Gallery - Phase 3 Testing
          </h1>
          <button
            onClick={toggleTheme}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
          >
            Toggle Theme ({theme === 'light' ? 'Switch to Dark' : 'Switch to Light'})
          </button>
          <button
            onClick={testAPI}
            className="bg-red-500 text-white px-4 py-2 rounded mb-4"
          >
            🧪 Test API Direct
          </button>

        </div>

        {/* Status */}
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <p className="text-blue-800 dark:text-blue-200">
            ✅ UI Components Ready |
            ✅ Table Widget Built |
            🔄 Testing Live Stock Data
          </p>
        </div>

        {/* Table Widget Test */}
        <div className="space-y-4">
          <h2 className={`text-2xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
            📊 Table Widget
          </h2>
          <TableWidget
            symbols={testSymbols}
            title="Tech Stocks Watchlist"
          />
        </div>

        {/* Coming Next */}
        <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 p-6 rounded-lg">
          <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            🚀 Coming Next in Phase 3:
          </h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="space-y-2">
              <h4 className="font-medium text-gray-800 dark:text-gray-200">📈 Finance Cards</h4>
              <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Market Gainers Card</li>
                <li>• Market Losers Card</li>
                <li>• Watchlist Card</li>
                <li>• Performance Card</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-gray-800 dark:text-gray-200">📊 Chart Widgets</h4>
              <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Line Charts</li>
                <li>• Candlestick Charts</li>
                <li>• Mini Price Charts</li>
                <li>• Trend Indicators</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-gray-800 dark:text-gray-200">⚙️ Widget Features</h4>
              <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Drag & Drop</li>
                <li>• Resize Handles</li>
                <li>• Configuration Panels</li>
                <li>• Auto Refresh</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Testing Instructions */}
        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-lg">
          <h3 className="text-lg font-semibold mb-3 text-yellow-800 dark:text-yellow-200">
            🧪 Test the Table Widget:
          </h3>
          <ol className="list-decimal list-inside space-y-2 text-yellow-700 dark:text-yellow-300">
            <li>Try searching for stocks (type "AAPL" or "GOOGL")</li>
            <li>Click the "Symbol" header to sort</li>
            <li>Watch the live data indicators (colored dots in Status column)</li>
            <li>Check pagination if you add more stocks</li>
            <li>Toggle dark/light theme to see styling</li>
            <li>Observe loading skeletons when data loads</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
