import Link from 'next/link'
import { articles, lines, lineBySlug, works } from '@/lib/site'

export default function HomePage() {
  const featured = articles[0]
  const line = lineBySlug(featured.line)

  return (
    <div className="mx-auto max-w-[960px] px-4 pb-8 md:px-8">
      <p className="max-w-xs text-sm leading-6">
        Soy Reinaldo Loyo. Escribo sobre tecnología, crecimiento personal e idiomas.
      </p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {lines.map((item) => (
          <li key={item.slug}>
            <Link href={`/categorias/${item.slug}`} className="rounded-full border border-[#E4E4E4] px-2.5 py-1 text-xs text-[#6F6F6F]">
              {item.name}
            </Link>
          </li>
        ))}
      </ul>

      <article className="mt-20 max-w-xl">
        <h1 className="font-[family-name:var(--font-lora)] text-5xl font-normal leading-[1.05] tracking-tight md:text-6xl">
          <Link href={`/posts/${featured.slug}`}>{featured.title}</Link>
        </h1>
        {line ? <p className="mt-5 text-sm text-[#9A5B4A]">{line.name}</p> : null}
        <p className="mt-2 text-sm text-[#8A8A8A]">{featured.date}</p>
      </article>

      <hr className="my-14 border-[#E6E6E6]" />

      <section>
        <h2 className="text-sm">Portafolio</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-[140px_140px_minmax(0,1fr)] sm:items-start">
          {works.slice(0, 2).map((work) => (
            <Link key={work.slug} href="/portafolio" className="block bg-[#E7E2D8]" aria-label={work.title}>
              <span className="block aspect-[5/4]" />
            </Link>
          ))}
          <div className="space-y-4 text-sm leading-5">
            {works.slice(0, 2).map((work) => (
              <p key={work.slug}>
                <Link href="/portafolio" className="hover:underline">
                  {work.title}
                </Link>
              </p>
            ))}
            <Link href="/portafolio" className="inline-block text-[#6F6F6F] hover:underline">
              Ver todo el trabajo
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
