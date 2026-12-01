import type { Metadata } from 'next'
import { Lora, Montserrat } from 'next/font/google'
import './globals.css'

export const dynamic = 'force-dynamic'

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
})

const lora = Lora({
  subsets: ['latin'],
  variable: '--font-lora',
})

export const metadata: Metadata = {
  title: {
    default: 'mikai.blog',
    template: '%s · mikai.blog',
  },
  description: 'Reinaldo Loyo escribe sobre tecnología, crecimiento personal e idiomas.',
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${montserrat.className} ${montserrat.variable} ${lora.variable} antialiased`}>{children}</body>
    </html>
  )
}
