import React, { useState, useEffect, useMemo } from 'react'; // ✅ Add useMemo import
import { Widget } from '@/types';
import { WidgetWrapper } from '@/components/widgets/WidgetWrapper';
import { FormattedValue } from '@/components/widgets/FormattedValue';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface WidgetRendererProps {
  widget: Widget;
}

export const WidgetRenderer: React.FC<WidgetRendererProps> = ({ widget }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ CRITICAL FIX: Move getValueAtPath ABOVE useMemo
  const getValueAtPath = (obj: any, path: string) => {
    if (!obj || !path) return undefined;
    return path.split('.').reduce((current, key) => current?.[key], obj);
  };

  // ✅ CRITICAL FIX: Move getDisplayValue ABOVE useMemo too
  const getDisplayValue = (value: any) => {
    if (value === null || value === undefined) {
      return 'N/A';
    }
    
    if (typeof value !== 'object') {
      return value;
    }
    
    if (typeof value === 'object') {
      const keys = Object.keys(value);
      if (keys.length === 1) {
        return value[keys[0]];
      }
      return JSON.stringify(value, null, 2);
    }
    
    return String(value);
  };

  // ✅ FIX: Now useMemo can access getValueAtPath since it's defined above
  const chartData = useMemo(() => {
    // Only compute chart data when widget is chart type and has data
    if (!data || !widget.config.selectedFields?.length || widget.type !== 'chart') {
      return [];
    }
    
    const selectedFields = widget.config.selectedFields;
    const entry: any = { name: 'Current Values' };
    
    selectedFields.forEach((fieldPath: string) => {
      const value = getValueAtPath(data, fieldPath); // ✅ Now this works!
      const numValue = parseFloat(value) || 0;
      const fieldName = fieldPath.split('.').pop() || fieldPath;
      entry[fieldName] = numValue;
    });
    
    return Array.from({ length: 5 }, (_, index) => {
      const timeEntry: any = { name: `Point ${index + 1}` };
      selectedFields.forEach((fieldPath: string) => {
        const value = getValueAtPath(data, fieldPath); // ✅ Now this works!
        const numValue = parseFloat(value) || 0;
        const fieldName = fieldPath.split('.').pop() || fieldPath;
        timeEntry[fieldName] = numValue + (Math.random() - 0.5) * numValue * 0.02;
      });
      return timeEntry;
    });
  }, [data, widget.config.selectedFields, widget.type]); // ✅ Proper dependencies

  // Fetch data from API
  useEffect(() => {
    if (widget.config.apiEndpoint) {
      fetchWidgetData();
      const interval = setInterval(fetchWidgetData, widget.config.refreshInterval || 30000);
      return () => clearInterval(interval);
    }
  }, [widget.config.apiEndpoint, widget.config.refreshInterval]);

  const fetchWidgetData = async () => {
    try {
      setLoading(true);
      const response = await fetch(widget.config.apiEndpoint!);
      const result = await response.json();
      setData(result);
      setError(null);
    } catch (err) {
      setError('Failed to fetch data');
      console.error('Widget data fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderCustomWidget = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-32 text-red-400">
          <div className="text-center">
            <p className="text-sm">Error loading data</p>
            <p className="text-xs text-gray-500 mt-1">{error}</p>
          </div>
        </div>
      );
    }

    if (!data || !widget.config.selectedFields?.length) {
      return (
        <div className="flex items-center justify-center h-32 text-gray-400">
          <p className="text-sm">No data available</p>
        </div>
      );
    }

    const selectedFields = widget.config.selectedFields;
    const fieldFormats = widget.config.fieldFormats || {};

    switch (widget.type) {
      case 'card':
        return (
          <div className="p-6">
            <h3 className="text-white font-medium mb-4">{widget.title}</h3>
            <div className="space-y-3">
              {selectedFields.slice(0, 4).map((fieldPath: string, index: number) => {
                const value = getValueAtPath(data, fieldPath);
                const displayValue = getDisplayValue(value);
                
                const format = fieldFormats[fieldPath] || 'raw';
                const formatterOptions = {
                  type: format as any,
                  precision: format === 'currency' ? 2 : undefined,
                };

                return (
                  <div key={fieldPath} className="flex justify-between items-center gap-2">
                    <span className="text-gray-400 text-sm capitalize flex-shrink-0 max-w-[50%] truncate">
                      {fieldPath.split('.').pop()?.replace(/_/g, ' ')}
                    </span>
                    <div className="flex-1 text-right overflow-hidden">
                      <FormattedValue
                        value={displayValue}
                        format={formatterOptions}
                        showColorCoding={format === 'currency' || format === 'percentage' || format === 'number'}
                        className="font-medium text-sm"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'table':
        return (
          <div className="p-4">
            <h3 className="text-white font-medium mb-4">{widget.title}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700">
                    {selectedFields.map((fieldPath: string) => (
                      <th key={fieldPath} className="text-left py-2 text-gray-400">
                        {fieldPath.split('.').pop()?.replace(/_/g, ' ')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(data) ? (
                    data.slice(0, 5).map((row: any, index: number) => (
                      <tr key={index} className="border-b border-gray-800">
                        {selectedFields.map((fieldPath: string) => {
                          const value = getValueAtPath(row, fieldPath);
                          const format = fieldFormats[fieldPath] || 'raw';
                          const formatterOptions = {
                            type: format as any,
                            precision: format === 'currency' ? 2 : undefined,
                          };

                          return (
                            <td key={fieldPath} className="py-2">
                              <FormattedValue
                                value={value}
                                format={formatterOptions}
                                showColorCoding={format === 'currency' || format === 'percentage' || format === 'number'}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={selectedFields.length} className="py-4 text-center text-gray-400">
                        Single object data - use Card view instead
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'chart':
        // ✅ FIXED: Use pre-computed chartData from useMemo above (NO hook call here)
        return (
          <div className="p-4">
            <h3 className="text-white font-medium mb-4">{widget.title}</h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#9CA3AF"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    stroke="#9CA3AF"
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px'
                    }}
                    labelStyle={{ color: '#F3F4F6' }}
                  />
                  {selectedFields.slice(0, 3).map((fieldPath: string, index: number) => {
                    const colors = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'];
                    const fieldName = fieldPath.split('.').pop() || fieldPath;
                    
                    return (
                      <Line
                        key={fieldPath}
                        type="monotone"
                        dataKey={fieldName}
                        stroke={colors[index % colors.length]}
                        strokeWidth={2}
                        dot={{ fill: colors[index % colors.length], strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    );
                  })}
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-48 text-gray-400">
                <p className="text-sm">No numeric data available for charting</p>
              </div>
            )}
          </div>
        );

      case 'performance':
        return (
          <div className="p-6">
            <h3 className="text-white font-medium mb-4">{widget.title}</h3>
            <div className="grid grid-cols-2 gap-4">
              {selectedFields.slice(0, 4).map((fieldPath: string) => {
                const value = getValueAtPath(data, fieldPath);
                const format = fieldFormats[fieldPath] || 'raw';
                const formatterOptions = {
                  type: format as any,
                  precision: format === 'currency' ? 2 : undefined,
                };

                return (
                  <div key={fieldPath} className="text-center p-4 bg-gray-700 rounded-lg overflow-hidden">
                    <div className="text-lg font-bold mb-1 truncate">
                      <FormattedValue
                        value={value}
                        format={formatterOptions}
                        showColorCoding
                        className="text-lg"
                      />
                    </div>
                    <div className="text-xs text-gray-400 capitalize truncate">
                      {fieldPath.split('.').pop()?.replace(/_/g, ' ')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      default:
        return (
          <div className="p-6">
            <h3 className="text-white font-medium mb-3">{widget.title}</h3>
            <div className="space-y-2">
              {selectedFields.slice(0, 3).map((fieldPath: string) => {
                const value = getValueAtPath(data, fieldPath);
                const format = fieldFormats[fieldPath] || 'raw';
                const formatterOptions = {
                  type: format as any,
                  precision: format === 'currency' ? 2 : undefined,
                };

                return (
                  <div key={fieldPath} className="text-center">
                    <div className="text-lg font-bold">
                      <FormattedValue
                        value={value}
                        format={formatterOptions}
                        showColorCoding
                        className="text-xl"
                      />
                    </div>
                    <div className="text-xs text-gray-400 capitalize">
                      {fieldPath.split('.').pop()?.replace(/_/g, ' ')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
    }
  };

  return (
    <WidgetWrapper widget={widget}>
      {renderCustomWidget()}
    </WidgetWrapper>
  );
};
