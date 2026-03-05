import { Factory } from 'lucide-react'

export default function Footer() {
  return (
    <div className="text-center text-xs text-gray-500 pt-4 flex justify-center gap-4">
      <span className="flex items-center gap-1">
        <Factory className="w-3 h-3" /> Datos de sensores simulados
      </span>
      <span>•</span>
      <span>Diseño fiel a Murgas Weather</span>
    </div>
  )
}