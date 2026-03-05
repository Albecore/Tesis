// hooks/useWebSocket.js
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export function useWebSocket(url = 'ws://localhost:3001') {
  const [isConnected, setIsConnected] = useState(false);
  const [sensors, setSensors] = useState({});
  const [lastMessage, setLastMessage] = useState(null);
  const [error, setError] = useState(null);
  const [clientId, setClientId] = useState(null);
  
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttempts = useRef(0);

  // ============================================
  // CONECTAR WEBSOCKET
  // ============================================
  const connect = useCallback(() => {
    try {
      if (wsRef.current?.readyState === WebSocket.OPEN) return;
      
      wsRef.current = new WebSocket(url);
      
      wsRef.current.onopen = () => {
        console.log('🟢 WebSocket conectado');
        setIsConnected(true);
        setError(null);
        reconnectAttempts.current = 0;
      };
      
      wsRef.current.onclose = () => {
        console.log('🔴 WebSocket desconectado');
        setIsConnected(false);
        
        // Reconnect con exponential backoff
        const timeout = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
        reconnectTimeoutRef.current = setTimeout(() => {
          reconnectAttempts.current += 1;
          connect();
        }, timeout);
      };
      
      wsRef.current.onerror = (event) => {
        console.error('⚠️ WebSocket error:', event);
        setError('Error de conexión WebSocket');
      };
      
      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setLastMessage(data);
          
          switch (data.type) {
            case 'connection_established':
              setClientId(data.clientId);
              console.log('✅ Cliente ID:', data.clientId);
              break;
              
            case 'sensor_initial':
            case 'sensor_update':
              setSensors(prev => ({
                ...prev,
                [data.sensor]: {
                  ...data.data,
                  timestamp: data.timestamp,
                  battery: data.battery,
                  location: data.location
                }
              }));
              break;
              
            case 'subscribed':
              console.log('📡 Suscrito a sensor:', data.sensor);
              break;
              
            case 'history_data':
              // Manejar datos históricos
              break;
          }
        } catch (error) {
          console.error('Error parsing message:', error);
        }
      };
      
    } catch (err) {
      console.error('Error conectando WebSocket:', err);
      setError(err.message);
    }
  }, [url]);

  // ============================================
  // ENVIAR MENSAJE
  // ============================================
  const sendMessage = useCallback((message) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
      return true;
    }
    return false;
  }, []);

  // ============================================
  // SUSCRIBIRSE A SENSOR
  // ============================================
  const subscribeToSensor = useCallback((sensorId) => {
    return sendMessage({
      command: 'subscribe',
      sensor: sensorId,
      timestamp: new Date().toISOString()
    });
  }, [sendMessage]);

  // ============================================
  // OBTENER HISTÓRICO
  // ============================================
  const getHistoricalData = useCallback((sensorId, hours = 24) => {
    return sendMessage({
      command: 'get_history',
      sensor: sensorId,
      hours,
      timestamp: new Date().toISOString()
    });
  }, [sendMessage]);

  // ============================================
  // PING / LATENCIA
  // ============================================
  const ping = useCallback(() => {
    const start = Date.now();
    sendMessage({ command: 'ping' });
    
    return new Promise((resolve) => {
      const handler = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'pong') {
          const latency = Date.now() - start;
          wsRef.current.removeEventListener('message', handler);
          resolve(latency);
        }
      };
      wsRef.current.addEventListener('message', handler);
      
      setTimeout(() => {
        wsRef.current.removeEventListener('message', handler);
        resolve(-1);
      }, 5000);
    });
  }, [sendMessage]);

  // ============================================
  // DESCONECTAR
  // ============================================
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    
    setIsConnected(false);
    setClientId(null);
  }, []);

  // ============================================
  // EFECTO DE CONEXIÓN
  // ============================================
  useEffect(() => {
    connect();
    
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  // Obtener sensor principal
  const mainSensor = sensors.murgas1 || null;
  
  // Obtener todos los sensores como array
  const sensorsList = Object.entries(sensors).map(([id, data]) => ({
    id,
    ...data
  }));

  return {
    isConnected,
    sensors: sensorsList,
    mainSensor,
    clientId,
    lastMessage,
    error,
    sendMessage,
    subscribeToSensor,
    getHistoricalData,
    ping,
    disconnect,
    reconnect: connect
  };
}