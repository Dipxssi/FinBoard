import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Percent } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { formatPrice, formatPercent, getChangeColor } from '@/lib/utils';

interface PerformanceMetric {
  label: string;
  value: number;
  change: number;
  changePercent: number;
  format: 'currency' | 'percent' | 'number';
}

interface PerformanceWidgetProps {
  title?: string;
  metrics: PerformanceMetric[];
  className?: string;
}

export const PerformanceWidget: React.FC<PerformanceWidgetProps> = ({
  title = 'Portfolio Performance',
  metrics,
  className
}) => {
  const formatValue = (value: number, format: 'currency' | 'percent' | 'number') => {
    switch (format) {
      case 'currency':
        return formatPrice(value);
      case 'percent':
        return formatPercent(value);
      default:
        return value.toLocaleString();
    }
  };

  const getTrendIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="w-4 h-4" />;
    if (change < 0) return <TrendingDown className="w-4 h-4" />;
    return <DollarSign className="w-4 h-4" />;
  };

  return (
    <Card title={title} className={className}>
      <div className="space-y-4">
        {metrics.map((metric, index) => (
          <div 
            key={index}
            className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${getChangeColor(metric.change).includes('green') ? 'bg-green-900/50' : 'bg-red-900/50'}`}>
                <div className={getChangeColor(metric.change)}>
                  {getTrendIcon(metric.change)}
                </div>
              </div>
              <div>
                <div className="text-gray-300 text-sm">{metric.label}</div>
                <div className="text-white font-semibold">
                  {formatValue(metric.value, metric.format)}
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className={`font-medium ${getChangeColor(metric.change)}`}>
                {metric.change >= 0 ? '+' : ''}{formatValue(metric.change, metric.format)}
              </div>
              <div className={`text-sm ${getChangeColor(metric.changePercent)}`}>
                {metric.changePercent >= 0 ? '+' : ''}{formatPercent(metric.changePercent)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
