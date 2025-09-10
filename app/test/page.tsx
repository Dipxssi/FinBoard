'use client';

import { useState } from 'react';
import { useDashboardStore } from '@/store/dashboardStore';
import { useSmartStockData } from '@/hooks/useSmartStockData';
import { apiService } from '@/services/apiService';
import {Widget} from '@/types'

// Simple test component to verify our Phase 2 implementation
export default function TestPage() {
  const { theme, toggleTheme, widgets, addWidget } = useDashboardStore();
  const [testSymbol, setTestSymbol] = useState('AAPL');
  
  // Test our smart stock data hook
  const { data, isLoading, error, isLive } = useSmartStockData(testSymbol);
  
  // Test API service directly
  const [apiTestResult, setApiTestResult] = useState<any>(null);
  
  const testApiService = async () => {
    console.log('Testing API service...');
    try {
      const result = await apiService.getStockQuote('AAPL');
      setApiTestResult(result);
      console.log('API Test Result:', result);
    } catch (error) {
      console.error('API Test Failed:', error);
      setApiTestResult({ error: 'API test failed' });
    }
  };

  const testAddWidget = () => {
    const newWidget = {
      id: `widget-${Date.now()}`,
      type: 'card' as const,
      title: `Test Widget ${widgets.length + 1}`,
      position: { x: 0, y: widgets.length },
      size: { width: 4, height: 3 },
      config: {
        symbol: 'AAPL',
        refreshInterval: 30000,
      }
    };
    addWidget(newWidget);
  };

  return (
    <div className={`min-h-screen p-8 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          FinBoard Phase 2 Testing
        </h1>

        {/* Theme Test */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            1. Theme System Test
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Current theme: <span className="font-bold">{theme}</span>
          </p>
          <button
            onClick={toggleTheme}
            className="bg-primary-500 text-white px-4 py-2 rounded hover:bg-primary-600 transition-colors"
          >
            Toggle Theme
          </button>
        </div>

        {/* Zustand Store Test */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            2. Zustand Store Test
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Widgets in store: <span className="font-bold">{widgets.length}</span>
          </p>
          <button
            onClick={testAddWidget}
            className="bg-success text-white px-4 py-2 rounded hover:bg-green-600 transition-colors"
          >
            Add Test Widget
          </button>
          
          {widgets.length > 0 && (
            <div className="mt-4">
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">Widgets:</h3>
              <ul className="space-y-2">
                {widgets.map((widget : Widget) => (
                  <li key={widget.id} className="text-sm text-gray-600 dark:text-gray-300">
                    {widget.title} - {widget.type} - Position: ({widget.position.x}, {widget.position.y})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* API Service Test */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            3. API Service Test
          </h2>
          <button
            onClick={testApiService}
            className="bg-warning text-white px-4 py-2 rounded hover:bg-yellow-600 transition-colors mb-4"
          >
            Test API Service
          </button>
          
          {apiTestResult && (
            <div className="mt-4">
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">API Result:</h3>
              <pre className="bg-gray-100 dark:bg-gray-700 p-3 rounded text-sm overflow-auto text-gray-900 dark:text-gray-100">
                {JSON.stringify(apiTestResult, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Smart Stock Data Hook Test */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            4. Smart Stock Data Hook Test
          </h2>
          
          <div className="flex items-center gap-4 mb-4">
            <input
              type="text"
              value={testSymbol}
              onChange={(e) => setTestSymbol(e.target.value.toUpperCase())}
              placeholder="Enter stock symbol"
              className="px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-success animate-pulse' : 'bg-gray-400'}`} />
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {isLive ? 'LIVE' : 'CACHED'}
              </span>
            </div>
          </div>

          {isLoading && !data && (
            <div className="text-gray-600 dark:text-gray-300">Loading stock data...</div>
          )}

          {error && (
            <div className="text-danger bg-red-50 dark:bg-red-900/20 p-3 rounded">
              Error: {error}
            </div>
          )}

          {data && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  ${data.price?.toFixed(2) || 'N/A'}
                </div>
                <div className="text-sm text-gray-500">Price</div>
              </div>
              
              <div className="text-center">
                <div className={`text-2xl font-bold ${data.change >= 0 ? 'text-success' : 'text-danger'}`}>
                  {data.change >= 0 ? '+' : ''}{data.change?.toFixed(2) || 'N/A'}
                </div>
                <div className="text-sm text-gray-500">Change</div>
              </div>
              
              <div className="text-center">
                <div className={`text-2xl font-bold ${data.changePercent >= 0 ? 'text-success' : 'text-danger'}`}>
                  {data.changePercent >= 0 ? '+' : ''}{data.changePercent?.toFixed(2) || 'N/A'}%
                </div>
                <div className="text-sm text-gray-500">Change %</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {data.volume ? data.volume.toLocaleString() : 'N/A'}
                </div>
                <div className="text-sm text-gray-500">Volume</div>
              </div>
            </div>
          )}

          {data?.lastUpdated && (
            <div className="mt-4 text-xs text-gray-500">
              Last updated: {new Date(data.lastUpdated).toLocaleTimeString()}
            </div>
          )}
        </div>

        {/* Cache Test */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            5. Cache Test Instructions
          </h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-600 dark:text-gray-300">
            <li>Open browser developer tools (F12)</li>
            <li>Go to Network tab</li>
            <li>Click "Test API Service" button above</li>
            <li>Note the API call in Network tab</li>
            <li>Click "Test API Service" again within 15 seconds</li>
            <li>You should NOT see another API call (data served from cache)</li>
            <li>Wait 15+ seconds and click again</li>
            <li>You should see a new API call (cache expired)</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
