// contexts/WebSocketContext.jsx
'use client';

import { createContext, useContext } from 'react';
import { useWebSocket } from '@/hooks/useWebSocket';

const WebSocketContext = createContext(null);

export function WebSocketProvider({ children, wsUrl = 'ws://localhost:3001' }) {
  const webSocket = useWebSocket(wsUrl);
  
  return (
    <WebSocketContext.Provider value={webSocket}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocketContext() {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocketContext debe usarse dentro de WebSocketProvider');
  }
  return context;
}