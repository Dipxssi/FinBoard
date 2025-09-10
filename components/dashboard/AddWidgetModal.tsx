import React, { useState } from 'react';
import { useDashboardStore } from '@/store/dashboardStore';
import { generateId } from '@/lib/utils';

interface AddWidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddWidgetModal: React.FC<AddWidgetModalProps> = ({ isOpen, onClose }) => {
  const { addWidget } = useDashboardStore();
  const [formData, setFormData] = useState({
    name: '',
    apiUrl: '',
    refreshInterval: 30,
    displayMode: 'card' as 'card' | 'table' | 'chart' | 'performance',
    selectedFields: [] as string[]
  });
  const [isTestingApi, setIsTestingApi] = useState(false);
  const [apiTestResult, setApiTestResult] = useState<any>(null);

  const handleTestApi = async () => {
    if (!formData.apiUrl) return;
    
    setIsTestingApi(true);
    try {
      const response = await fetch(formData.apiUrl);
      const data = await response.json();
      setApiTestResult(data);
    } catch (error) {
      setApiTestResult({ error: 'Failed to connect to API' });
    }
    setIsTestingApi(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newWidget = {
      id: generateId(),
      type: formData.displayMode,
      title: formData.name,
      position: { x: 0, y: 0 },
      size: { width: formData.displayMode === 'table' ? 8 : 4, height: 4 },
      config: {
        apiEndpoint: formData.apiUrl,
        refreshInterval: formData.refreshInterval * 1000,
        fields: formData.selectedFields
      }
    };

    addWidget(newWidget);
    onClose();
    
    // Reset form
    setFormData({
      name: '',
      apiUrl: '',
      refreshInterval: 30,
      displayMode: 'card',
      selectedFields: []
    });
    setApiTestResult(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-semibold text-white">Add New Widget</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Widget Name */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Widget Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Bitcoin Price Tracker"
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          {/* API URL */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              API URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={formData.apiUrl}
                onChange={(e) => setFormData({ ...formData, apiUrl: e.target.value })}
                placeholder="e.g., https://api.coinbase.com/v2/exchange-rates?currency=BTC"
                className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
              <button
                type="button"
                onClick={handleTestApi}
                disabled={isTestingApi}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white rounded-lg transition-colors"
              >
                {isTestingApi ? 'Testing...' : 'Test'}
              </button>
            </div>
            
            {apiTestResult && (
              <div className="mt-2 p-3 bg-gray-700 rounded-lg">
                {apiTestResult.error ? (
                  <p className="text-red-400 text-sm">❌ {apiTestResult.error}</p>
                ) : (
                  <p className="text-green-400 text-sm">✅ API connection successful! 1 top-level fields found.</p>
                )}
              </div>
            )}
          </div>

          {/* Refresh Interval */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Refresh Interval (seconds)
            </label>
            <input
              type="number"
              value={formData.refreshInterval}
              onChange={(e) => setFormData({ ...formData, refreshInterval: parseInt(e.target.value) })}
              min="10"
              max="3600"
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          {/* Display Mode */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Display Mode
            </label>
            <div className="flex gap-2">
              {(['card', 'table', 'chart' , 'performance'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setFormData({ ...formData, displayMode: mode })}
                  className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
                    formData.displayMode === mode
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
            >
              Add Widget
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
