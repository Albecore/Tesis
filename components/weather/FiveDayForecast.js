// components/weather/FiveDayForecast.js
'use client';

import { CalendarDays, ChevronRight } from 'lucide-react';
import { useWebSocketContext } from '@/contexts/WebSocketContext';

const forecastData = [
  { day: 'Hoy', condition: 'Nublado', max: 24, min: 8 },
  { day: 'Mañana', condition: 'Despejado', max: 24, min: 9 },
  { day: 'Jue.', condition: 'Lluvia', max: 24, min: 13 },
  { day: 'Vie.', condition: 'Parc. nublado', max: 22, min: 11 },
  { day: 'Sáb.', condition: 'Despejado', max: 25, min: 12 },
];

export default function FiveDayForecast() {
  const { mainSensor } = useWebSocketContext();
  
  // Usar temperatura actual para ajustar el pronóstico
  const baseTemp = mainSensor?.temperature || 20;
  
  return (
    <div className="glass-card rounded-3xl p-6">
      <div className="flex items-center gap-2 text-sm uppercase tracking-wider text-gray-400 mb-4">
        <CalendarDays className="w-4 h-4 text-cyan-300" />
        Pronóstico de 5 días
      </div>
      <div className="space-y-4">
        {forecastData.map((item, i) => {
          // Ajustar temperaturas basado en sensor actual
          const maxOffset = i === 0 ? 0 : i === 1 ? 4 : i === 2 ? 4 : i === 3 ? 2 : 5;
          const minOffset = i === 0 ? -12 : i === 1 ? -11 : i === 2 ? -7 : i === 3 ? -9 : -8;
          
          return (
            <div key={i} className="flex justify-between items-center">
              <span className="font-medium text-white">{item.day}</span>
              <span className="text-gray-400">{item.condition}</span>
              <span className="font-semibold text-white">
                {Math.round(baseTemp + maxOffset)}° / {Math.round(baseTemp + minOffset)}°
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-5 text-cyan-400 font-semibold flex items-center gap-1 text-sm">
        <span>Más detalles</span> <ChevronRight className="w-4 h-4" />
      </div>
    </div>
  );
}