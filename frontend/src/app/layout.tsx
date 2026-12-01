import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { DM_Sans, JetBrains_Mono, Playfair_Display } from 'next/font/google'
import './globals.css'

export const dynamic = 'force-dynamic'

const sans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
})

const serif = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
})

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
})

const themeBoot = `(function(){try{var t=localStorage.getItem('mikai-theme');var dark=t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);if(dark)document.documentElement.classList.add('dark')}catch(e){}})();`

export const metadata: Metadata = {
  title: {
    default: 'mikai.blog',
    template: '%s · mikai.blog',
  },
  description: 'Reinaldo Loyo escribe sobre tecnología, crecimiento personal e idiomas.',
  robots: { index: false, follow: false },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined

  return (
    <html lang="es" suppressHydrationWarning className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  )
}
