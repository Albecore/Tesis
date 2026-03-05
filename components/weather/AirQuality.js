// components/weather/AirQuality.js - VERSIÓN WEBSOCKET
'use client';

import { Factory } from 'lucide-react';
import { useWebSocketContext } from '@/contexts/WebSocketContext';

export default function AirQuality() {
  const { mainSensor } = useWebSocketContext();
  
  const aqi = mainSensor?.airQuality || 21;
  const getAQIColor = (value) => {
    if (value <= 50) return 'text-green-300';
    if (value <= 100) return 'text-yellow-300';
    if (value <= 150) return 'text-orange-300';
    return 'text-red-300';
  };
  
  return (
    <div className="glass-card rounded-3xl p-6 flex flex-col justify-center">
      <div className="flex items-center gap-2 text-sm uppercase tracking-wider text-gray-400 mb-2">
        <Factory className="w-4 h-4 text-cyan-300" />
        Índice Calidad Aire (ICA)
      </div>
      <div className="flex items-end gap-4">
        <span className={`text-7xl font-bold ${getAQIColor(aqi)} leading-none`}>
          {aqi}
        </span>
        <span className="badge-ica">
          - {aqi <= 50 ? 'Bueno' : aqi <= 100 ? 'Moderado' : 'Malo'}
        </span>
      </div>
      <p className="text-gray-400 text-sm mt-2">
        {aqi <= 50 ? 'Calidad del aire satisfactoria' : 'Calidad del aire regular'}
      </p>
    </div>
  );
}