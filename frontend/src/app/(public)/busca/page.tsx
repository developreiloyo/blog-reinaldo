import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Buscar',
  robots: { index: false, follow: false },
}

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-[960px] px-4 pb-8 md:px-8">
      <h1 className="font-[family-name:var(--font-lora)] text-4xl font-normal">Buscar</h1>
      <p className="mt-6 max-w-md text-sm leading-6 text-[#6F6F6F]">
        La búsqueda entra con la spec de /busca. Esta página reserva el lugar y no se indexa.
      </p>
    </div>
  )
}
