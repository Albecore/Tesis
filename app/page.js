// app/page.js
import { WebSocketProvider } from '@/contexts/WebSocketContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import WebSocketDashboard from '@/components/websocket/WebSocketDashboard';
import CurrentWeather from '@/components/weather/CurrentWeather';
import AirQuality from '@/components/weather/AirQuality';
import HourlyForecast from '@/components/weather/HourlyForecast';
import FiveDayForecast from '@/components/weather/FiveDayForecast';
import WeatherDetails from '@/components/weather/WeatherDetails';
import UnitSettings from '@/components/settings/UnitSettings';
import OtherSettings from '@/components/settings/OtherSettings';
import CurrentConfig from '@/components/settings/CurrentConfig';

export default function Home() {
  return (
    <WebSocketProvider wsUrl="ws://localhost:3001">
      <main className="min-h-screen p-4 md:p-6 font-sans">
        <div className="max-w-7xl mx-auto space-y-6">
          <Header />
          
          {/* DASHBOARD WEBSOCKET EN TIEMPO REAL */}
          <WebSocketDashboard />
          
          <div className="grid md:grid-cols-2 gap-6">
            <CurrentWeather />
            <AirQuality />
          </div>

          <HourlyForecast />
          
          <div className="grid md:grid-cols-2 gap-6">
            <FiveDayForecast />
            <WeatherDetails />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass-card p-6 space-y-6">
              <UnitSettings />
              <hr className="border-white/10" />
              <div className="space-y-4">
                <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-300">
                  COMENTARIOS
                </h4>
                <p className="text-gray-400 text-sm">
                  ¿Tienes alguna sugerencia o comentario sobre la aplicación?...
                </p>
                <button className="flex items-center gap-2 bg-blue-900/50 hover:bg-blue-800/70 transition px-5 py-2.5 rounded-full text-white border border-blue-500/50 text-sm font-medium">
                  Enviar Comentario
                </button>
              </div>
              <CurrentConfig />
            </div>
            <OtherSettings />
          </div>

          <Footer />
        </div>
      </main>
    </WebSocketProvider>
  );
}