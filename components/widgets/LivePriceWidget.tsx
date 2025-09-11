import React, { useState } from 'react';
import { useWebSocket } from '@/hooks/useWebSocket';

interface LivePriceWidgetProps {
  widget?: any; // Optional widget prop for integration
}

export const LivePriceWidget: React.FC<LivePriceWidgetProps> = ({ widget }) => {
  const [price, setPrice] = useState<number>(0);
  const [change, setChange] = useState<number>(0);

  // ✅ Uses native WebSocket - no npm install needed!
  const { connectionStatus } = useWebSocket({
    url: 'wss://stream.binance.com:9443/ws/btcusdt@ticker',
    onMessage: (data) => {
      if (data.c) {
        setPrice(parseFloat(data.c));
        setChange(parseFloat(data.P)); // Price change percentage
      }
    },
    enabled: true
  });

  return (
    <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-medium">
          {widget?.title || 'Bitcoin Live Price'}
        </h3>
        <div className={`flex items-center gap-2 ${
          connectionStatus === 'connected' ? 'text-green-400' : 'text-red-400'
        }`}>
          <div className={`w-2 h-2 rounded-full ${
            connectionStatus === 'connected' ? 'bg-green-400 animate-pulse' : 'bg-red-400'
          }`} />
          <span className="text-xs font-medium">
            {connectionStatus === 'connected' ? 'LIVE' : 'OFFLINE'}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-white">
            BTC: ${price.toLocaleString()}
          </span>
        </div>
        
        {change !== 0 && (
          <div className={`text-sm font-medium ${
            change > 0 ? 'text-green-400' : 'text-red-400'
          }`}>
            {change > 0 ? '+' : ''}{change.toFixed(2)}% (24h)
          </div>
        )}

        <div className="text-xs text-gray-400">
          {connectionStatus === 'connecting' && 'Connecting to live feed...'}
          {connectionStatus === 'connected' && 'Live data from Binance'}
          {connectionStatus === 'disconnected' && 'Reconnecting...'}
        </div>
      </div>
    </div>
  );
};
