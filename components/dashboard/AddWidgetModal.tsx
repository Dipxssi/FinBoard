'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { X, Plus, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { useDashboardStore } from '@/store/dashboardStore';
import { JsonExplorer } from './JsonExplorer';
import { FieldPreview } from './FieldPreview';

interface AddWidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddWidgetModal: React.FC<AddWidgetModalProps> = ({ isOpen, onClose }) => {
  const { addWidget } = useDashboardStore();
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    title: '',
    apiEndpoint: '',
    refreshInterval: 30,
    type: 'card' as 'card' | 'table' | 'chart' | 'performance' // ✅ Removed 'live'
  });

  const [apiData, setApiData] = useState<any>(null);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [fieldFormats, setFieldFormats] = useState<Record<string, string>>({});
  const [previewField, setPreviewField] = useState<string | null>(null);

  const [isTestingApi, setIsTestingApi] = useState(false);
  const [apiTestResult, setApiTestResult] = useState<{
    success: boolean;
    message: string;
    data?: any;
  } | null>(null);

  const resetForm = () => {
    setFormData({
      title: '',
      apiEndpoint: '',
      refreshInterval: 30,
      type: 'card'
    });
    setStep(1);
    setApiData(null);
    setSelectedFields([]);
    setFieldFormats({});
    setPreviewField(null);
    setApiTestResult(null);
  };

  useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const testApiConnection = async () => {
    if (!formData.apiEndpoint) return;

    setIsTestingApi(true);
    setApiTestResult(null);

    try {
      const response = await fetch('/api/test-endpoint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: formData.apiEndpoint }),
      });

      const result = await response.json();

      if (result.success) {
        setApiData(result.data);
        setApiTestResult({
          success: true,
          message: `✓ API connection successful! Found ${Object.keys(result.data || {}).length} top-level fields.`,
          data: result.data
        });
      } else {
        setApiTestResult({
          success: false,
          message: `✗ ${result.error || 'Failed to connect to API'}`,
        });
      }
    } catch (error) {
      setApiTestResult({
        success: false,
        message: '✗ Network error or invalid API endpoint',
      });
    } finally {
      setIsTestingApi(false);
    }
  };

  const handleFieldToggle = (path: string, selected: boolean) => {
    setSelectedFields(prev =>
      selected
        ? [...prev, path]
        : prev.filter(field => field !== path)
    );
  };

  const handleFormatChange = (path: string, format: string) => {
    setFieldFormats(prev => ({ ...prev, [path]: format }));
    setPreviewField(null);
  };

  // ✅ FIXED: Standard validation for all widget types
  const handleSubmit = useCallback(() => {
    console.log('🔥 ADD WIDGET CLICKED!');

    if (!formData.title.trim() || !formData.apiEndpoint.trim()) {
      console.log('❌ Form validation failed');
      alert('Please fill in Widget Name and API URL');
      return;
    }

    if (selectedFields.length === 0) {
      console.log('❌ No fields selected');
      alert('Please select at least one field');
      return;
    }

    const widget = {
      id: crypto.randomUUID(),
      title: formData.title.trim(),
      type: formData.type,
      size: { width: 1, height: 1 },
      position: { x: 0, y: 0 },
      config: {
        apiEndpoint: formData.apiEndpoint.trim(),
        refreshInterval: formData.refreshInterval * 1000,
        selectedFields,
        fieldFormats,
        symbol: 'CUSTOM',
      },
    };

    console.log('✅ Adding widget:', widget);
    
    try {
      addWidget(widget);
      console.log('✅ Widget added successfully');
      onClose();
    } catch (error) {
      console.error('❌ Error adding widget:', error);
      alert('Error adding widget. Check console for details.');
    }
  }, [formData, selectedFields, fieldFormats, addWidget, onClose]);

  // ✅ FIXED: Standard validation
  const canProceedToStep2 = Boolean(apiTestResult?.success && apiData);
  const canProceedToStep3 = selectedFields.length > 0;
  const canSubmit = Boolean(
    formData.title.trim().length > 0 &&
    formData.apiEndpoint.trim().length > 0 &&
    selectedFields.length > 0
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg w-full max-w-4xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div>
            <h2 className="text-xl font-semibold text-white">Add New Widget</h2>
            <p className="text-gray-400 text-sm mt-1">
              Step {step} of 3 • All widgets show real-time data with offline caching
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* Step 1: Basic Configuration */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Widget Name *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  placeholder="e.g., Bitcoin Price Tracker"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  API URL *
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={formData.apiEndpoint}
                    onChange={(e) => setFormData({ ...formData, apiEndpoint: e.target.value })}
                    className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    placeholder="https://api.coinbase.com/v2/exchange-rates?currency=BTC"
                  />
                  <button
                    onClick={testApiConnection}
                    disabled={isTestingApi || !formData.apiEndpoint}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white rounded-lg flex items-center gap-2"
                  >
                    {isTestingApi ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Test'
                    )}
                  </button>
                </div>
              </div>

              {/* API Test Result */}
              {apiTestResult && (
                <div className={`p-4 rounded-lg border ${
                  apiTestResult.success
                    ? 'bg-green-900/20 border-green-600 text-green-400'
                    : 'bg-red-900/20 border-red-600 text-red-400'
                }`}>
                  <div className="flex items-center gap-2">
                    {apiTestResult.success ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <AlertCircle className="w-4 h-4" />
                    )}
                    <span className="text-sm">{apiTestResult.message}</span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Widget Type
                </label>
                {/* ✅ FIXED: Back to 4 columns for 4 widget types */}
                <div className="grid grid-cols-4 gap-2">
                  {(['card', 'table', 'chart', 'performance'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setFormData({ ...formData, type })}
                      className={`p-3 rounded-lg transition-colors text-center ${
                        formData.type === type
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      <div className="text-lg mb-1">
                        {type === 'card' && '📊'}
                        {type === 'table' && '📋'}
                        {type === 'chart' && '📈'}
                        {type === 'performance' && '⚡'}
                      </div>
                      <div className="text-xs capitalize">
                        {type}
                      </div>
                    </button>
                  ))}
                </div>
                {/* ✅ Live data info */}
                <div className="mt-3 p-3 bg-blue-900/20 border border-blue-600/20 rounded-lg">
                  <p className="text-blue-400 text-sm">
                    🔴 <strong>Live Data:</strong> All widgets automatically refresh and cache data for offline access
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Refresh Interval
                </label>
                <select
                  value={formData.refreshInterval}
                  onChange={(e) => setFormData({ ...formData, refreshInterval: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                >
                  <option value={15}>15 seconds (High frequency)</option>
                  <option value={30}>30 seconds (Recommended)</option>
                  <option value={60}>1 minute</option>
                  <option value={300}>5 minutes</option>
                </select>
              </div>
            </div>
          )}

          {/* Step 2: Field Selection */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="text-sm text-gray-400">
                Select the data fields you want to display in your widget.
                Fields marked in <span className="text-green-400">green</span> are selected.
              </div>

              <JsonExplorer
                data={apiData}
                selectedFields={selectedFields}
                onFieldToggle={handleFieldToggle}
                onPreview={setPreviewField}
              />

              {selectedFields.length > 0 && (
                <div className="bg-gray-900 p-4 rounded-lg">
                  <h4 className="text-white font-medium mb-2">Selected Fields ({selectedFields.length}):</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedFields.map(field => (
                      <span
                        key={field}
                        className="px-2 py-1 bg-green-600 text-white text-xs rounded-full font-mono"
                      >
                        {field}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-white font-medium mb-4">Review & Create</h3>
                <div className="bg-gray-900 p-4 rounded-lg">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-400">Widget Name:</span>
                      <div className="text-white font-medium">{formData.title}</div>
                    </div>
                    <div>
                      <span className="text-gray-400">Type:</span>
                      <div className="text-white font-medium capitalize">{formData.type}</div>
                    </div>
                    <div>
                      <span className="text-gray-400">Data Source:</span>
                      <div className="text-white font-medium">🔴 Live API + Cache</div>
                    </div>
                    <div>
                      <span className="text-gray-400">Refresh Rate:</span>
                      <div className="text-white font-medium">{formData.refreshInterval}s</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-green-900/10 border border-green-600/20 rounded-lg p-4">
                <div className="flex items-center gap-2 text-green-400 mb-2">
                  <CheckCircle className="w-4 h-4" />
                  <span className="font-medium">Live Widget Ready!</span>
                </div>
                <p className="text-sm text-gray-300">
                  Your widget will show real-time data with automatic offline caching.
                  Data updates every {formData.refreshInterval} seconds when online.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center p-6 border-t border-gray-700 bg-gray-800">
          <div className="flex gap-2">
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg"
              >
                Back
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg"
            >
              Cancel
            </button>

            {step === 1 && (
              <button
                onClick={() => setStep(2)}
                disabled={!canProceedToStep2}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  canProceedToStep2
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                }`}
              >
                Next: Select Fields
              </button>
            )}

            {step === 2 && (
              <button
                onClick={() => setStep(3)}
                disabled={!canProceedToStep3}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  canProceedToStep3
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                }`}
              >
                Next: Review
              </button>
            )}

            {step === 3 && (
              <button
                onClick={handleSubmit}
                disabled={!canSubmit}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  canSubmit
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                }`}
              >
                Create Live Widget
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Field Preview Modal */}
      {previewField && (
        <FieldPreview
          data={apiData}
          selectedPath={previewField}
          onClose={() => setPreviewField(null)}
          onFormatChange={handleFormatChange}
          currentFormat={fieldFormats[previewField]}
        />
      )}
    </div>
  );
};
