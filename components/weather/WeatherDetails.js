// components/weather/WeatherDetails.js
'use client';

import { Droplets, Thermometer, SunDim, Gauge, CloudRain } from 'lucide-react';
import { useWebSocketContext } from '@/contexts/WebSocketContext';

export default function WeatherDetails() {
  const { mainSensor } = useWebSocketContext();
  
  if (!mainSensor) {
    return (
      <div className="glass-card rounded-3xl p-6 animate-pulse">
        <div className="h-4 bg-white/5 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-white/5 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }
  
  return (
    <div className="glass-card rounded-3xl p-6">
      <div className="flex items-center gap-2 text-sm uppercase tracking-wider text-gray-400 mb-4">
        Detalles Adicionales
      </div>
      <div className="space-y-3">
        <div className="detail-row">
          <span className="flex items-center gap-2 text-gray-300">
            <Droplets className="w-4 h-4 text-sky-400" /> Humedad
          </span>
          <span className="font-bold text-white text-lg">{mainSensor.humidity?.toFixed(0) || '93'}%</span>
        </div>
        <div className="detail-row">
          <span className="flex items-center gap-2 text-gray-300">
            <Thermometer className="w-4 h-4 text-sky-400" /> Sensación
          </span>
          <span className="font-bold text-white text-lg">{((mainSensor.temperature || 20) * 0.9).toFixed(0)}°C</span>
        </div>
        <div className="detail-row">
          <span className="flex items-center gap-2 text-gray-300">
            <SunDim className="w-4 h-4 text-yellow-400" /> Índice UV
          </span>
          <span className="font-bold text-white text-lg">{mainSensor.uvIndex || 0}</span>
        </div>
        <div className="detail-row">
          <span className="flex items-center gap-2 text-gray-300">
            <Gauge className="w-4 h-4 text-sky-400" /> Presión
          </span>
          <span className="font-bold text-white text-lg">{mainSensor.pressure || 1027} hPa</span>
        </div>
        <div className="bg-black/20 p-3 rounded-xl space-y-1">
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-2 text-gray-300">
              <CloudRain className="w-4 h-4 text-blue-400" /> Sensibilidad de lluvia
            </span>
            <span className="font-bold text-white text-lg">{mainSensor.rainProbability || 2}%</span>
          </div>
          <p className="text-xs text-gray-400 pl-6">
            {(mainSensor.rainProbability || 2) < 10 
              ? 'Probabilidad muy baja de precipitaciones'
              : 'Probabilidad moderada de precipitaciones'}
          </p>
        </div>
      </div>
    </div>
  );
}