// components/weather/CurrentWeather.js - VERSIÓN WEBSOCKET
'use client';

import { useWebSocketContext } from '@/contexts/WebSocketContext';

export default function CurrentWeather() {
  const { mainSensor } = useWebSocketContext();
  
  if (!mainSensor) {
    return (
      <div className="glass-card rounded-3xl p-6 flex flex-col justify-center animate-pulse">
        <div className="h-24 bg-white/5 rounded-lg mb-2"></div>
        <div className="h-6 bg-white/5 rounded w-2/3"></div>
      </div>
    );
  }
  
  return (
    <div className="glass-card rounded-3xl p-6 flex flex-col justify-center">
      <div className="text-7xl md:text-8xl font-bold text-white leading-none">
        {mainSensor.temperature?.toFixed(1)}°C
      </div>
      <div className="text-xl text-sky-200 font-medium mt-2">
        {mainSensor.condition || 'Parcialmente Nublado'}
      </div>
      <div className="text-gray-300 mt-3 text-lg">
        <span className="font-semibold">Máx:</span> {(mainSensor.temperature + 4)?.toFixed(1)}°C 
        <span className="mx-2 text-gray-500">•</span> 
        <span className="font-semibold">Mín:</span> {(mainSensor.temperature - 6)?.toFixed(1)}°C
      </div>
      <div className="mt-2 text-xs text-cyan-400/70 flex items-center gap-1">
        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
        WebSocket · Tiempo real
      </div>
    </div>
  );
}