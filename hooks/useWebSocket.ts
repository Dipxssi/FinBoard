import { useEffect, useRef, useState } from 'react';

interface UseWebSocketProps {
  url: string;
  onMessage?: (data: any) => void;
  enabled?: boolean;
}

export const useWebSocket = ({ url, onMessage, enabled = true }: UseWebSocketProps) => {
  const ws = useRef<WebSocket | null>(null); // ✅ Uses native browser WebSocket
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');

  useEffect(() => {
    if (!enabled) return;

    const connect = () => {
      try {
        setConnectionStatus('connecting');
        // ✅ Native browser WebSocket API - NO npm package needed!
        ws.current = new WebSocket(url);

        ws.current.onopen = () => {
          console.log('✅ WebSocket connected');
          setConnectionStatus('connected');
        };

        ws.current.onmessage = (event) => {
          const data = JSON.parse(event.data);
          onMessage?.(data);
        };

        ws.current.onclose = () => {
          setConnectionStatus('disconnected');
          setTimeout(() => connect(), 5000); // Auto-reconnect
        };

        ws.current.onerror = (error) => {
          console.log('❌ WebSocket error:', error);
          setConnectionStatus('disconnected');
        };
      } catch (error) {
        setConnectionStatus('disconnected');
      }
    };

    connect();
    return () => ws.current?.close();
  }, [url, enabled]);

  return { connectionStatus };
};
