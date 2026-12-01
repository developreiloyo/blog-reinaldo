import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Quién soy',
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[960px] px-4 pb-8 md:px-8">
      <h1 className="font-[family-name:var(--font-lora)] text-4xl font-normal">Quién soy</h1>
      <div className="mt-10 grid items-start gap-8 md:grid-cols-[220px_minmax(0,28rem)]">
        <div className="aspect-square bg-[#8E9B86]" role="img" aria-label="Espacio para la foto" />
        <div className="space-y-4 font-[family-name:var(--font-lora)] text-lg leading-8">
          <p>Hola, soy Reinaldo.</p>
          <p>Escribo sobre tecnología, crecimiento personal e idiomas. El portafolio reúne el trabajo.</p>
        </div>
      </div>
    </div>
  )
}
