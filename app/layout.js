// app/layout.js
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Murgas Weather - Sensores Simulados',
  description: 'Pronóstico del tiempo con datos de sensores simulados',
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path fill="%2333aaff" d="M18 6c-6.5 0-12 4.5-12 10 0 5.5 5.5 10 12 10s12-4.5 12-10c0-5.5-5.5-10-12-10z"/></svg>',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={inter.className}>{children}</body>
    </html>
  )
}