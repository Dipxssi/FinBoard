import React, { useState, useEffect } from 'react';
import { Settings, X, Save, Trash2, RefreshCw } from 'lucide-react';
import { useDashboardStore } from '@/store/dashboardStore';
import { Widget } from '@/types';

interface WidgetSettingsProps {
  widget: Widget;
  isOpen: boolean;
  onClose: () => void;
}

export const WidgetSettings: React.FC<WidgetSettingsProps> = ({ 
  widget, 
  isOpen, 
  onClose 
}) => {
  const { updateWidget, removeWidget } = useDashboardStore();
  
  const [config, setConfig] = useState({
    title: widget.title,
    symbol: widget.config.symbol || 'AAPL',
    refreshInterval: (widget.config.refreshInterval || 30000) / 1000, // Convert to seconds
    chartType: widget.config.chartType || 'line',
    displayFields: ['price', 'change', 'volume']
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Validation function
  const validateConfig = () => {
    const newErrors: Record<string, string> = {};
    
    if (!config.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!config.symbol.trim()) {
      newErrors.symbol = 'Symbol is required';
    } else if (!/^[A-Z]{1,5}$/.test(config.symbol)) {
      newErrors.symbol = 'Symbol must be 1-5 uppercase letters';
    }
    
    if (config.refreshInterval < 5) {
      newErrors.refreshInterval = 'Minimum 5 seconds';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateConfig()) return;
    
    setIsSaving(true);
    
    try {
      // Simulate API validation delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      updateWidget(widget.id, {
        title: config.title,
        config: {
          ...widget.config,
          symbol: config.symbol,
          refreshInterval: config.refreshInterval * 1000, // Convert back to ms
          chartType: config.chartType as 'line' | 'candlestick',
        }
      });
      
      onClose();
    } catch (error) {
      setErrors({ general: 'Failed to save settings' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${widget.title}"?`)) {
      removeWidget(widget.id);
      onClose();
    }
  };

  const handleReset = () => {
    if (window.confirm('Reset widget to default settings?')) {
      setConfig({
        title: `${config.symbol} Widget`,
        symbol: config.symbol,
        refreshInterval: 30,
        chartType: 'line',
        displayFields: ['price', 'change', 'volume']
      });
      setErrors({});
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-green-400" />
            <h2 className="text-xl font-semibold text-white">Widget Settings</h2>
          </div>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Error Banner */}
        {errors.general && (
          <div className="mx-6 mt-4 p-3 bg-red-900/20 border border-red-600 rounded-lg text-red-400 text-sm">
            {errors.general}
          </div>
        )}

        {/* Form */}
        <div className="p-6 space-y-6">
          {/* Widget Title */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Widget Title *
            </label>
            <input
              type="text"
              value={config.title}
              onChange={(e) => setConfig({...config, title: e.target.value})}
              className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.title ? 'border-red-500' : 'border-gray-600'
              }`}
              placeholder="Enter widget title"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-400">{errors.title}</p>
            )}
          </div>

          {/* Stock Symbol */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Stock Symbol *
            </label>
            <input
              type="text"
              value={config.symbol}
              onChange={(e) => setConfig({...config, symbol: e.target.value.toUpperCase()})}
              className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.symbol ? 'border-red-500' : 'border-gray-600'
              }`}
              placeholder="e.g., AAPL, TSLA, MSFT"
            />
            {errors.symbol && (
              <p className="mt-1 text-sm text-red-400">{errors.symbol}</p>
            )}
          </div>

          {/* Refresh Interval */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Refresh Interval
            </label>
            <select
              value={config.refreshInterval}
              onChange={(e) => setConfig({...config, refreshInterval: parseInt(e.target.value)})}
              className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.refreshInterval ? 'border-red-500' : 'border-gray-600'
              }`}
            >
              <option value={5}>5 seconds</option>
              <option value={15}>15 seconds</option>
              <option value={30}>30 seconds</option>
              <option value={60}>1 minute</option>
              <option value={300}>5 minutes</option>
              <option value={900}>15 minutes</option>
            </select>
            {errors.refreshInterval && (
              <p className="mt-1 text-sm text-red-400">{errors.refreshInterval}</p>
            )}
          </div>

          {/* Chart Type (for chart widgets) */}
          {widget.type === 'chart' && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Chart Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['line', 'candlestick'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setConfig({...config, chartType: type})}
                    className={`px-3 py-2 rounded-lg font-medium capitalize transition-colors ${
                      config.chartType === type
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Display Fields */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Display Fields
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['price', 'change', 'volume', 'marketCap'].map((field) => (
                <label key={field} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.displayFields.includes(field)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setConfig({
                          ...config,
                          displayFields: [...config.displayFields, field]
                        });
                      } else {
                        setConfig({
                          ...config,
                          displayFields: config.displayFields.filter(f => f !== field)
                        });
                      }
                    }}
                    className="w-4 h-4 text-green-600 bg-gray-700 border-gray-600 rounded focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-300 capitalize">{field}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 p-6 pt-0">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Changes
              </>
            )}
          </button>
          
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Reset
          </button>
          
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};
