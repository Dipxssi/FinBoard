import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Widget } from '@/types';
import { WidgetWrapper } from '@/components/widgets/WidgetWrapper';
import { FormattedValue } from '@/components/widgets/FormattedValue';
import { LivePriceWidget } from '@/components/widgets/LivePriceWidget';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useDashboardStore } from '@/store/dashboardStore';

interface WidgetRendererProps {
  widget: Widget;
}

export const WidgetRenderer: React.FC<WidgetRendererProps> = ({ widget }) => {
  const removeWidget = useDashboardStore((state) => state.removeWidget);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // ✅ Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // ✅ FIXED: Proper useCallback for functions
  const getValueAtPath = useCallback((obj: any, path: string) => {
    if (!obj || !path) return undefined;
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }, []);

  const getDisplayValue = useCallback((value: any) => {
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
  }, []);

  // ✅ FIXED: useMemo with proper dependencies
  const chartData = useMemo(() => {
    if (!data || !widget.config.selectedFields?.length || widget.type !== 'chart') {
      return [];
    }

    const selectedFields = widget.config.selectedFields;

    return Array.from({ length: 5 }, (_, index) => {
      const timeEntry: any = { name: `Point ${index + 1}` };
      selectedFields.forEach((fieldPath: string) => {
        const value = getValueAtPath(data, fieldPath);
        const numValue = parseFloat(value) || 0;
        const fieldName = fieldPath.split('.').pop() || fieldPath;
        timeEntry[fieldName] = numValue + (Math.random() - 0.5) * numValue * 0.02;
      });
      return timeEntry;
    });
  }, [data, widget.config.selectedFields, widget.type, getValueAtPath]);

  // ✅ FIXED: Proper data fetching with status updates
  const fetchWidgetData = useCallback(async () => {
    if (!widget.config.apiEndpoint) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/test-endpoint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: widget.config.apiEndpoint }),
      });

      const result = await response.json();

      if (result.success) {
        setData(result.data);
        setLastUpdated(new Date());
        console.log('✅ Widget data updated:', widget.title);
      } else {
        throw new Error(result.error || 'API request failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch data';
      setError(errorMessage);
      console.error('Widget data fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [widget.config.apiEndpoint, widget.title]);

  // ✅ Effect for data fetching
  useEffect(() => {
    if (widget.config.apiEndpoint) {
      fetchWidgetData();
      const interval = setInterval(fetchWidgetData, widget.config.refreshInterval || 30000);
      return () => clearInterval(interval);
    }
  }, [fetchWidgetData, widget.config.refreshInterval]);

  // ✅ FIXED: Delete function moved outside StatusIndicator
  const handleDelete = () => {
    console.log('🔘 Delete clicked for:', widget.title, 'ID:', widget.id);
    removeWidget(widget.id);
  };

  // ✅ FIXED: Clean StatusIndicator without delete button
  const StatusIndicator: React.FC = () => {
    const statusClass = isOnline && !error ? 'bg-green-400 animate-pulse' : 'bg-yellow-400';
    const statusText = error ? 'CACHED' : 'LIVE';

    return (
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${statusClass}`} />
        <span className="text-xs text-gray-400">{statusText}</span>
        {lastUpdated && (
          <span className="text-xs text-gray-500">
            {lastUpdated.toLocaleTimeString()}
          </span>
        )}
      </div>
    );
  };

  // ✅ FIXED: Widget Header with non-overlapping buttons
  const WidgetHeader: React.FC<{ title: string }> = ({ title }) => {
    return (
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-medium pr-4">{title}</h3>
        
        {/* ✨ FIXED: Button container with proper spacing */}
        <div className="flex items-center gap-2">
          <StatusIndicator />

          {/* Delete button */}
          <button
            onClick={handleDelete}
            className="text-gray-400 hover:text-red-400 p-1 rounded  pr-8
                       transition-colors hover:bg-red-50 hover:bg-opacity-10 flex-shrink-0"
            title={`Delete ${title}`}
            aria-label={`Delete widget ${title}`}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    );
  };

  const renderCustomWidget = () => {
    if (loading && !data) {
      return (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
        </div>
      );
    }

    if (!data && error) {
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
      case 'websocket':
      case 'live':
        return <LivePriceWidget widget={widget} />;

      case 'card':
        return (
          <div className="p-6">
            {/* ✅ FIXED: Using new WidgetHeader component */}
            <WidgetHeader title={widget.title} />
            <div className="space-y-3">
              {selectedFields.slice(0, 4).map((fieldPath: string) => {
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
            <WidgetHeader title={widget.title} />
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
        return (
          <div className="p-4">
            <WidgetHeader title={widget.title} />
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
            <WidgetHeader title={widget.title} />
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
            <WidgetHeader title={widget.title} />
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
