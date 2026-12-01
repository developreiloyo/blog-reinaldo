import type { Metadata } from 'next'
import { works } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Portafolio',
}

export default function PortfolioPage() {
  return (
    <div className="shell py-16">
      <p className="meta">Trabajo</p>
      <h1 className="display mt-3 text-4xl md:text-5xl">Trabajo seleccionado</h1>
      <ul className="mt-10">
        {works.map((work) => (
          <li key={work.slug} className="border-t border-[var(--line)] py-6">
            <p className="meta">{work.year}</p>
            <h2 className="display mt-2 text-2xl">{work.title}</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-[var(--muted-foreground)]">{work.summary}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
