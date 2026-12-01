import type { Metadata } from 'next'
import { works } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Portafolio',
}

export default function PortfolioPage() {
  return (
    <div className="mx-auto max-w-[960px] px-4 pb-8 md:px-8">
      <h1 className="font-[family-name:var(--font-lora)] text-4xl font-normal">Trabajo seleccionado</h1>
      <ul className="mt-10">
        {works.map((work) => (
          <li key={work.slug} className="border-t border-[#E6E6E6] py-6">
            <div className="flex items-baseline justify-between gap-6">
              <h2 className="font-[family-name:var(--font-lora)] text-2xl font-normal">{work.title}</h2>
              <p className="text-sm text-[#8A8A8A]">{work.year}</p>
            </div>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#6F6F6F]">{work.summary}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
