import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '@/components/ui/Card';
import { useSmartStockData } from '@/hooks/useSmartStockData';

interface LineChartWidgetProps {
  symbol: string;
  title?: string;
  className?: string;
}

interface ChartDataPoint {
  time: string;
  price: number;
  volume?: number;
}

export const LineChartWidget: React.FC<LineChartWidgetProps> = ({
  symbol,
  title,
  className
}) => {
  const { data, isLoading, error } = useSmartStockData(symbol);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '3M'>('1D');

  // Generate sample historical data for demonstration
  useEffect(() => {
    if (data) {
      const generateHistoricalData = () => {
        const points: ChartDataPoint[] = [];
        const basePrice = data.price;
        const now = new Date();
        
        // Generate 24 hours of sample data (hourly points)
        for (let i = 23; i >= 0; i--) {
          const time = new Date(now.getTime() - (i * 60 * 60 * 1000));
          const variation = (Math.random() - 0.5) * 0.05; // ±2.5% variation
          const price = basePrice * (1 + variation);
          
          points.push({
            time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            price: parseFloat(price.toFixed(2)),
            volume: Math.floor(Math.random() * 1000000)
          });
        }
        
        return points;
      };

      setChartData(generateHistoricalData());
    }
  }, [data]);

  const formatPrice = (value: number) => `$${value.toFixed(2)}`;
  const formatVolume = (value: number) => {
    if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
    if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
    return value.toString();
  };

  const currentPrice = data?.price || 0;
  const priceChange = data?.change || 0;
  const priceChangePercent = data?.changePercent || 0;

  return (
    <Card 
      title={title || `${symbol} Price Chart`}
      className={className}
      action={
        <div className="flex gap-1">
          {(['1D', '1W', '1M', '3M'] as const).map((period) => (
            <button
              key={period}
              onClick={() => setTimeframe(period)}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                timeframe === period
                  ? 'bg-green-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      }
    >
      {/* Price Summary */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-2xl font-bold text-white">
            {formatPrice(currentPrice)}
          </div>
          <div className={`text-sm flex items-center gap-1 ${
            priceChange >= 0 ? 'text-green-400' : 'text-red-400'
          }`}>
            <span>{priceChange >= 0 ? '▲' : '▼'}</span>
            <span>{formatPrice(Math.abs(priceChange))} ({Math.abs(priceChangePercent).toFixed(2)}%)</span>
          </div>
        </div>
        <div className="text-right text-sm text-gray-400">
          <div>Volume</div>
          <div>{data?.volume ? formatVolume(data.volume) : 'N/A'}</div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-400">Loading chart...</div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-red-400">Error loading chart data</div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="time" 
                stroke="#9CA3AF"
                fontSize={12}
                tickCount={6}
              />
              <YAxis 
                stroke="#9CA3AF"
                fontSize={12}
                tickFormatter={formatPrice}
                domain={['dataMin - 5', 'dataMax + 5']}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                formatter={(value: number, name: string) => [
                  formatPrice(value),
                  'Price'
                ]}
                labelStyle={{ color: '#9CA3AF' }}
              />
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke={priceChange >= 0 ? '#10B981' : '#EF4444'}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: priceChange >= 0 ? '#10B981' : '#EF4444' }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
};
