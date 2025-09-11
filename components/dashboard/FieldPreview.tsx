import React from 'react';
import { X, Palette, Hash, Calendar, DollarSign, Percent } from 'lucide-react';
import { formatValue } from '@/lib/dataFormatters';

interface FieldPreviewProps {
  data: any;
  selectedPath: string;
  onClose: () => void;
  onFormatChange: (path: string, format: string) => void;
  currentFormat?: string;
}

export const FieldPreview: React.FC<FieldPreviewProps> = ({
  data,
  selectedPath,
  onClose,
  onFormatChange,
  currentFormat = 'raw'
}) => {
  const getValueAtPath = (obj: any, path: string) => {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  };

  const rawValue = getValueAtPath(data, selectedPath);

  const formatOptions = [
    { 
      id: 'raw', 
      label: 'Raw Value', 
      icon: Hash, 
      example: String(rawValue),
      description: 'Display value as-is'
    },
    { 
      id: 'currency', 
      label: 'Currency (USD)', 
      icon: DollarSign, 
      example: formatValue(rawValue, { type: 'currency' }),
      description: 'Format as US Dollar'
    },
    { 
      id: 'percentage', 
      label: 'Percentage', 
      icon: Percent, 
      example: formatValue(rawValue, { type: 'percentage' }),
      description: 'Display as percentage'
    },
    { 
      id: 'number', 
      label: 'Formatted Number', 
      icon: Hash, 
      example: formatValue(rawValue, { type: 'number' }),
      description: 'Format with thousands separators'
    },
    { 
      id: 'date', 
      label: 'Date Only', 
      icon: Calendar, 
      example: formatValue(rawValue, { type: 'date' }),
      description: 'Format as date (MMM DD, YYYY)'
    },
    { 
      id: 'datetime', 
      label: 'Date & Time', 
      icon: Calendar, 
      example: formatValue(rawValue, { type: 'datetime' }),
      description: 'Format as date and time'
    },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg w-full max-w-md border border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div>
            <h3 className="text-white font-medium">Field Preview</h3>
            <p className="text-gray-400 text-sm mt-1 font-mono">{selectedPath}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Value */}
        <div className="p-4 border-b border-gray-700">
          <div className="text-sm text-gray-400 mb-1">Current Value:</div>
          <div className="bg-gray-900 p-3 rounded-lg font-mono text-sm text-green-400">
            {JSON.stringify(rawValue, null, 2)}
          </div>
        </div>

        {/* Format Options */}
        <div className="p-4">
          <h4 className="text-white font-medium mb-3">Display Format:</h4>
          <div className="space-y-2">
            {formatOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => onFormatChange(selectedPath, option.id)}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${
                  currentFormat === option.id
                    ? 'bg-green-900/20 border-green-500 text-white'
                    : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <div className="flex items-center gap-3">
                  <option.icon className="w-4 h-4" />
                  <div className="flex-1">
                    <div className="font-medium">{option.label}</div>
                    <div className="text-xs text-gray-400 mt-1 font-mono">
                      {option.example}
                    </div>
                  </div>
                  {currentFormat === option.id && (
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 p-4 pt-0">
          <button
            onClick={() => onFormatChange(selectedPath, currentFormat || 'raw')}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
          >
            Apply Format
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
