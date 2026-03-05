import { CheckCircle } from 'lucide-react'

export default function UnitSettings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm uppercase tracking-wider text-gray-400">
        Ajustes · Unidades de medida
      </div>
      
      <div>
        <h4 className="text-xs font-semibold text-gray-400 mb-2">UNIDAD DE TEMPERATURA</h4>
        <div className="space-y-1">
          <div className="unit-selected">
            <span className="font-bold text-white">°C</span>
            <span className="text-white/90">Celcius</span>
            <CheckCircle className="w-4 h-4 text-green-400" />
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 text-gray-400">
            <span className="font-bold">°F</span> Fahrenheit
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-gray-400 mb-2">UNIDAD DE VELOCIDAD DEL VIENTO</h4>
        <div className="space-y-1">
          <div className="unit-selected">
            <span className="font-bold text-white">km/h</span>
            <span className="text-white/90">Kilómetros por hora</span>
            <CheckCircle className="w-4 h-4 text-green-400" />
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 text-gray-400">
            <span className="font-bold">mph</span> Millas por hora
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 text-gray-400">
            <span className="font-bold">m/s</span> Metros por segundo
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-gray-400 mb-2">UNIDADES DE PRESIÓN ATMOSFÉRICA</h4>
        <div className="space-y-1">
          <div className="flex items-center gap-2 px-3 py-1.5 text-gray-400">
            <span className="font-bold">mbar</span> Milibar
          </div>
          <div className="unit-selected">
            <span className="font-bold text-white">hPa</span>
            <span className="text-white/90">Hectopascal</span>
            <CheckCircle className="w-4 h-4 text-green-400" />
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 text-gray-400">
            <span className="font-bold">inHg</span> Pulgadas de mercurio
          </div>
        </div>
      </div>
    </div>
  )
}