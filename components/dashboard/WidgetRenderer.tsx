import React from 'react';
import { Widget } from '@/types';
import { TableWidget } from '@/components/widgets/table/TableWidget';
import { LineChartWidget } from '@/components/widgets/charts/LineChartWidget';
import { EnhancedStockCard } from '@/components/widgets/cards/EnhancedStockCard';
import { PerformanceWidget } from '@/components/widgets/performance/PerformanceWidget';

interface WidgetRendererProps {
  widget: Widget;
}

export const WidgetRenderer: React.FC<WidgetRendererProps> = ({ widget }) => {
  const renderWidget = () => {
    switch (widget.type) {
      case 'table':
        return (
          <TableWidget 
            symbols={['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN']}
            title={widget.title}
          />
        );
      
      case 'card':
        return (
          <EnhancedStockCard 
            symbol="AAPL" // Default to AAPL, can be made configurable
          />
        );
      
      case 'chart':
        return (
          <LineChartWidget 
            symbol="AAPL"
            title={widget.title}
          />
        );

      case 'performance':
        return (
          <PerformanceWidget
            title={widget.title}
            metrics={[
              {
                label: 'Total Return',
                value: 25420.50,
                change: 1250.30,
                changePercent: 5.17,
                format: 'currency'
              },
              {
                label: 'Day P&L',
                value: 840.25,
                change: 320.15,
                changePercent: 2.45,
                format: 'currency'
              },
              {
                label: 'Success Rate',
                value: 68.5,
                change: 3.2,
                changePercent: 4.9,
                format: 'percent'
              }
            ]}
          />
        );
      
      default:
        return (
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="text-white">Unknown widget type: {widget.type}</div>
          </div>
        );
    }
  };

  return renderWidget();
};
