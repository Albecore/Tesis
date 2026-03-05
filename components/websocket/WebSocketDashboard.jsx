// components/websocket/WebSocketDashboard.jsx (actualizado)
'use client';

import { useState, useEffect } from 'react';
import { useWebSocketContext } from '@/contexts/WebSocketContext';
import { 
  Wifi, WifiOff, Activity, Battery, MapPin, Clock,
  RefreshCw, Radio, Signal, Zap, Database, AlertCircle
} from 'lucide-react';

export default function WebSocketDashboard() {
  const { 
    isConnected, 
    sensors, 
    mainSensor, 
    clientId, 
    ping, 
    reconnect,
    subscribeToSensor,
    sendMessage
  } = useWebSocketContext();
  
  const [latency, setLatency] = useState(null);
  const [selectedSensor, setSelectedSensor] = useState('murgas1');
  const [dbStats, setDbStats] = useState(null);
  const [alerts, setAlerts] = useState([]);

  // Medir latencia
  useEffect(() => {
    if (isConnected) {
      const interval = setInterval(async () => {
        const ms = await ping();
        setLatency(ms);
      }, 10000);
      
      ping().then(ms => setLatency(ms));
      
      return () => clearInterval(interval);
    }
  }, [isConnected, ping]);

  // Suscribirse a sensor
  useEffect(() => {
    if (isConnected && selectedSensor) {
      subscribeToSensor(selectedSensor);
      
      // Pedir estadísticas de BD
      fetch('http://localhost:3001/stats')
        .then(res => res.json())
        .then(data => setDbStats(data))
        .catch(err => console.error('Error fetching stats:', err));
    }
  }, [isConnected, selectedSensor, subscribeToSensor]);

  const sensorData = sensors.find(s => s.id === selectedSensor) || mainSensor;

  return (
    <div className="glass-card rounded-2xl p-5 mb-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Radio className="w-5 h-5 text-cyan-400" />
          <h3 className="font-semibold text-white">Datos y Sensores Simulados</h3>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Estado BD */}
          {dbStats && (
            <div className="flex items-center gap-1 px-3 py-1.5 bg-purple-900/30 rounded-full text-xs text-purple-200">
              <Database className="w-3.5 h-3.5" />
              {dbStats.readings?.total || 0} lecturas
            </div>
          )}
          
          {/* Estado conexión */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs
            ${isConnected 
              ? 'bg-green-900/60 text-green-100 border border-green-500/40' 
              : 'bg-red-900/60 text-red-100 border border-red-500/40'}`}>
            {isConnected 
              ? <><Wifi className="w-3.5 h-3.5" /> Online</>
              : <><WifiOff className="w-3.5 h-3.5" /> Offline</>}
          </div>
          
          {/* Latencia */}
          {latency && latency > 0 && (
            <div className="flex items-center gap-1 px-3 py-1.5 bg-blue-900/30 rounded-full text-xs text-blue-200">
              <Zap className="w-3.5 h-3.5" />
              {latency}ms
            </div>
          )}
          
          <button
            onClick={reconnect}
            className="p-1.5 hover:bg-white/10 rounded-full transition"
            title="Reconectar"
          >
            <RefreshCw className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Selector de sensores */}
      <div className="flex flex-wrap gap-2 mb-4">
        {sensors.map(sensor => (
          <button
            key={sensor.id}
            onClick={() => setSelectedSensor(sensor.id)}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2
              ${selectedSensor === sensor.id 
                ? 'bg-cyan-900/60 text-cyan-100 border border-cyan-500/50' 
                : 'bg-gray-800/40 text-gray-300 border border-gray-700 hover:bg-gray-800'}`}
          >
            <Signal className="w-3.5 h-3.5" />
            {sensor.name || sensor.id}
            {sensor.battery && (
              <span className="flex items-center gap-1 ml-1 text-gray-400">
                <Battery className="w-3 h-3" />
                {sensor.battery}%
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Datos del sensor */}
      {sensorData && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-black/30 p-3 rounded-xl">
            <div className="text-xs text-gray-400 mb-1">Temperatura</div>
            <div className="text-2xl font-bold text-white">
              {sensorData.temperature?.toFixed(1)}°C
            </div>
          </div>
          
          <div className="bg-black/30 p-3 rounded-xl">
            <div className="text-xs text-gray-400 mb-1">Humedad</div>
            <div className="text-2xl font-bold text-white">
              {sensorData.humidity?.toFixed(0)}%
            </div>
          </div>
          
          <div className="bg-black/30 p-3 rounded-xl">
            <div className="text-xs text-gray-400 mb-1">Presión</div>
            <div className="text-2xl font-bold text-white">
              {sensorData.pressure} hPa
            </div>
          </div>
          
          <div className="bg-black/30 p-3 rounded-xl">
            <div className="text-xs text-gray-400 mb-1">Viento</div>
            <div className="text-2xl font-bold text-white">
              {sensorData.windSpeed} km/h
            </div>
            <div className="text-xs text-gray-400">{sensorData.windDirection}</div>
          </div>
        </div>
      )}

      {/* Info de BD y timestamp */}
      {isConnected && clientId && (
        <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-3 gap-2 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <Activity className="w-3 h-3" />
            Client: {clientId.slice(0, 6)}...
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {sensorData?.timestamp && new Date(sensorData.timestamp).toLocaleTimeString()}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {sensorData?.location?.lat?.toFixed(4)}, {sensorData?.location?.lng?.toFixed(4)}
          </span>
        </div>
      )}
      
      {/* Alertas recientes */}
      {alerts.length > 0 && (
        <div className="mt-3 bg-yellow-900/30 border border-yellow-700/50 rounded-xl p-2">
          <div className="flex items-center gap-1 text-xs text-yellow-300">
            <AlertCircle className="w-3 h-3" />
            Alertas activas: {alerts.length}
          </div>
        </div>
      )}
    </div>
  );
}