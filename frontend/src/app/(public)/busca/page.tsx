import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Buscar',
  robots: { index: false, follow: false },
}

export default function SearchPage() {
  return (
    <div className="shell py-16">
      <h1 className="display text-4xl md:text-5xl">Buscar</h1>
      <p className="mt-6 max-w-md text-sm leading-6 text-[var(--muted-foreground)]">
        La búsqueda entra con la spec de /busca. Esta página reserva el lugar y no se indexa.
      </p>
    </div>
  )
}
