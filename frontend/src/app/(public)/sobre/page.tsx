import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Quién soy',
}

export default function AboutPage() {
  return (
    <div className="shell py-16">
      <p className="meta">Sobre</p>
      <h1 className="display mt-3 text-4xl md:text-5xl">Quién soy</h1>
      <div className="mt-10 grid items-start gap-8 md:grid-cols-[220px_minmax(0,36rem)]">
        <div className="aspect-square border border-[var(--line)] bg-[var(--muted)]" role="img" aria-label="Espacio para la foto" />
        <div className="reading space-y-4">
          <p>Hola, soy Reinaldo.</p>
          <p>Escribo sobre tecnología, crecimiento personal e idiomas. El portafolio reúne el trabajo.</p>
        </div>
      </div>
    </div>
  )
}
