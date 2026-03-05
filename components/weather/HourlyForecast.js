// components/weather/HourlyForecast.js
'use client';

import { Clock, ArrowUp, Sunrise, Sunset } from 'lucide-react';
import { useWebSocketContext } from '@/contexts/WebSocketContext';

export default function HourlyForecast() {
  const { mainSensor } = useWebSocketContext();
  
  const temp = mainSensor?.temperature || 19;
  const windSpeed = mainSensor?.windSpeed || 2.1;
  const windDir = mainSensor?.windDirection || 'N';
  
  return (
    <div className="glass-card rounded-3xl p-6">
      <div className="flex items-center gap-2 text-sm uppercase tracking-wider text-gray-400 mb-4">
        <Clock className="w-4 h-4 text-cyan-300" />
        Previsión de 24 horas
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { time: 'Ahora', temp: Math.round(temp - 2), wind: `${windDir} ${(windSpeed - 0.2).toFixed(1)} km/h`, rotation: 0 },
          { time: '12:00', temp: Math.round(temp + 1), wind: `${windDir} ${(windSpeed + 0.2).toFixed(1)} km/h`, rotation: 0 },
          { time: '15:00', temp: Math.round(temp + 2), wind: `NO ${(windSpeed + 0.4).toFixed(1)} km/h`, rotation: -45 },
        ].map((item, i) => (
          <div key={i} className="bg-black/30 rounded-2xl p-4 text-center backdrop-blur-sm border border-white/5">
            <div className="text-gray-400 text-sm mb-2">{item.time}</div>
            <div className="text-3xl font-bold text-white">{item.temp}°C</div>
            <div className="flex items-center justify-center gap-1 text-sm text-gray-300 mt-2">
              <ArrowUp className="w-3 h-3" style={{ transform: `rotate(${item.rotation}deg)` }} />
              {item.wind}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between mt-6 text-sm text-gray-300 border-t border-white/10 pt-4">
        <span className="flex items-center gap-2">
          <Sunrise className="w-4 h-4 text-yellow-400" /> Amanecer: 07:09
        </span>
        <span className="flex items-center gap-2">
          <Sunset className="w-4 h-4 text-orange-400" /> Atardecer: 18:19
        </span>
      </div>
    </div>
  );
}