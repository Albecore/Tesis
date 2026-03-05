import { Sliders, Cloud } from 'lucide-react'

export default function OtherSettings() {
  return (
    <div className="glass-card rounded-3xl p-6 space-y-6">
      <div className="flex items-center gap-2 text-sm uppercase tracking-wider text-gray-400">
        <Sliders className="w-4 h-4 text-cyan-300" />
        OTRAS CONFIGURACIONES
      </div>

      <div className="flex items-start gap-4">
        <div className="relative inline-flex items-center">
          <div className="w-12 h-6 bg-green-700 rounded-full border border-green-400/50"></div>
          <div className="absolute left-1 w-4 h-4 bg-white rounded-full shadow"></div>
        </div>
        <div>
          <h4 className="font-semibold text-white">Actualización nocturna automática</h4>
          <p className="text-xs text-gray-400">
            Actualiza entre las 23:00 y 07:00 cuando estés conectado a WiFi
          </p>
        </div>
      </div>

      <div className="flex items-start gap-4">
        <div className="relative inline-flex items-center">
          <div className="w-12 h-6 bg-green-700 rounded-full border border-green-400/50"></div>
          <div className="absolute left-1 w-4 h-4 bg-white rounded-full shadow"></div>
        </div>
        <div>
          <h4 className="font-semibold text-white">Efectos de sonido</h4>
          <p className="text-xs text-gray-400">
            Sonidos ambientales según el clima (lluvia, viento, etc.)
          </p>
        </div>
      </div>

      <hr className="border-white/10" />

      <div className="flex justify-between items-center text-sm text-gray-400 pt-2">
        <span className="flex items-center gap-1">
          <Cloud className="w-4 h-4" /> Weather App v1.0.0
        </span>
        <span>© 2024 Murgas Weather</span>
      </div>
    </div>
  )
}