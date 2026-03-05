import { MapPin, ChevronRight, Factory } from 'lucide-react'

export default function Header() {
  return (
    <section className="glass-card rounded-3xl p-5 md:p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
            Murgas
          </h1>
          <p className="text-sm text-sky-200/80 mt-1">
            Pronóstico del tiempo · sensores simulados
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10">
          <Factory className="w-4 h-4 text-cyan-300" />
          <span className="text-xs text-gray-300">DATOS SIMULADOS</span>
        </div>
      </div>

      <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-cyan-800/40 flex items-center justify-between hover:bg-white/10 transition">
        <div className="flex items-start gap-3">
          <div className="bg-cyan-900/50 p-2 rounded-full">
            <MapPin className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h3 className="font-semibold text-white text-base">
              Activar los servicios de localización
            </h3>
            <p className="text-xs text-gray-400">
              Para obtener pronósticos más precisos
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-gray-400" />
      </div>
    </section>
  )
}