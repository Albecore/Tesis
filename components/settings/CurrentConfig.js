import { RotateCcw } from 'lucide-react'

export default function CurrentConfig() {
  return (
    <div className="bg-black/40 rounded-2xl p-5 mt-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-white">CONFIGURACIÓN ACTUAL</span>
        <button className="flex items-center gap-2 text-xs bg-gray-800/70 hover:bg-gray-700 px-4 py-2 rounded-full text-gray-300 border border-gray-600">
          <RotateCcw className="w-3 h-3" />
          Restablecer Configuración
        </button>
      </div>
      <div className="flex flex-wrap gap-4 mt-4">
        <span className="text-gray-400">
          Temperatura <span className="ml-2 bg-gray-800 px-3 py-1 rounded-full text-white font-bold">°C</span>
        </span>
        <span className="text-gray-400">
          Velocidad viento <span className="ml-2 bg-gray-800 px-3 py-1 rounded-full text-white font-bold">km/h</span>
        </span>
        <span className="text-gray-400">
          Presión <span className="ml-2 bg-gray-800 px-3 py-1 rounded-full text-white font-bold">hPa</span>
        </span>
      </div>
    </div>
  )
}