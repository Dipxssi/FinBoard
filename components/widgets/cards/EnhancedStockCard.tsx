import React from 'react';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { MiniChart } from '@/components/widgets/charts/MiniChart';
import { useSmartStockData } from '@/hooks/useSmartStockData';
import { formatPrice, formatPercent, getChangeColor } from '@/lib/utils';

interface EnhancedStockCardProps {
  symbol: string;
  className?: string;
}

export const EnhancedStockCard: React.FC<EnhancedStockCardProps> = ({
  symbol,
  className
}) => {
  const { data, isLoading, error } = useSmartStockData(symbol);

  // Generate sample mini chart data
  const miniChartData = React.useMemo(() => {
    const baseValue = data?.price || 100;
    return Array.from({ length: 20 }, (_, i) => ({
      value: baseValue + (Math.random() - 0.5) * 10
    }));
  }, [data?.price]);

  if (isLoading) {
    return (
      <Card className={className}>
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-700 rounded w-1/3"></div>
          <div className="h-8 bg-gray-700 rounded w-2/3"></div>
          <div className="h-10 bg-gray-700 rounded"></div>
        </div>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card className={className}>
        <div className="text-center py-4">
          <div className="text-red-400 text-sm">Error loading {symbol}</div>
        </div>
      </Card>
    );
  }

  const isPositive = data.change >= 0;

  return (
    <Card className={className}>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-white font-semibold">{symbol}</div>
            <div className={`p-1 rounded-full ${isPositive ? 'bg-green-900/50' : 'bg-red-900/50'}`}>
              {isPositive ? (
                <TrendingUp className={`w-3 h-3 ${getChangeColor(data.change)}`} />
              ) : (
                <TrendingDown className={`w-3 h-3 ${getChangeColor(data.change)}`} />
              )}
            </div>
          </div>
          <div className={`p-1 rounded-full ${data.isLive ? 'bg-green-900/50' : 'bg-yellow-900/50'}`}>
            <Activity className={`w-3 h-3 ${data.isLive ? 'text-green-400' : 'text-yellow-400'}`} />
          </div>
        </div>

        {/* Price */}
        <div>
          <div className="text-2xl font-bold text-white">
            {formatPrice(data.price)}
          </div>
          <div className={`text-sm ${getChangeColor(data.change)}`}>
            {data.change >= 0 ? '+' : ''}{formatPrice(data.change)} ({formatPercent(data.changePercent)})
          </div>
        </div>

        {/* Mini Chart */}
        <div className="mt-4">
          <MiniChart 
            data={miniChartData}
            color={isPositive ? '#10B981' : '#EF4444'}
            height={50}
          />
        </div>

        {/* Volume */}
        {data.volume && (
          <div className="text-xs text-gray-400 border-t border-gray-700 pt-2">
            Volume: {data.volume.toLocaleString()}
          </div>
        )}
      </div>
    </Card>
  );
};
