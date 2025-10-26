import { useEffect, useState, useCallback, useRef } from 'react';
import type { WebSocketMessage, TransactionDetails } from '@/types';

/**
 * Custom hook for WebSocket transaction monitoring
 */
export function useWebSocket(signature: string | null, apiUrl: string) {
  const [transactionDetails, setTransactionDetails] = useState<TransactionDetails | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);

  /**
   * Connect to WebSocket
   */
  const connect = useCallback(() => {
    if (!signature || wsRef.current) return;

    try {
      // Convert HTTP(S) URL to WS(S) URL
      const wsUrl = apiUrl.replace(/^http/, 'ws');
      const url = `${wsUrl}/monitor?signature=${signature}`;

      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected');
        setConnected(true);
        setError(null);
        reconnectAttemptsRef.current = 0;
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);

          setTransactionDetails({
            signature: message.signature,
            status: message.status,
            confirmations: message.confirmations,
            gatewayPath: message.gatewayPath,
            jitoTipRefunded: message.jitoTipRefunded,
            confirmedAt: message.timestamp,
            error: message.error,
          });

          // Close connection if transaction is confirmed or failed
          if (message.status === 'confirmed' || message.status === 'failed') {
            ws.close();
          }
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err);
        }
      };

      ws.onerror = (event) => {
        console.error('WebSocket error:', event);
        setError(new Error('WebSocket connection error'));
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected');
        setConnected(false);
        wsRef.current = null;

        // Reconnect logic (max 5 attempts)
        if (reconnectAttemptsRef.current < 5) {
          reconnectAttemptsRef.current += 1;
          const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 10000);

          reconnectTimeoutRef.current = setTimeout(() => {
            console.log(`Reconnecting... (attempt ${reconnectAttemptsRef.current})`);
            connect();
          }, delay);
        }
      };
    } catch (err) {
      console.error('Failed to create WebSocket connection:', err);
      setError(err instanceof Error ? err : new Error('Failed to connect'));
    }
  }, [signature, apiUrl]);

  /**
   * Disconnect WebSocket
   */
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setConnected(false);
  }, []);

  /**
   * Auto-connect/disconnect on signature change
   */
  useEffect(() => {
    if (signature) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [signature, connect, disconnect]);

  return {
    connected,
    transactionDetails,
    error,
    connect,
    disconnect,
  };
}
