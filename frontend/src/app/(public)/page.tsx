import Link from 'next/link'
import { articles, lines, lineBySlug, works } from '@/lib/site'

export default function HomePage() {
  const featured = articles[0]
  const line = lineBySlug(featured.line)
  const meta = line ? `${line.name} — ${featured.date}` : featured.date

  return (
    <div className="shell py-16">
      <p className="max-w-sm text-sm leading-6">
        Soy Reinaldo Loyo. Escribo sobre tecnología, crecimiento personal e idiomas.
      </p>
      <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
        {lines.map((item) => (
          <li key={item.slug}>
            <Link href={`/categorias/${item.slug}`} className="tag">
              {item.name}
            </Link>
          </li>
        ))}
      </ul>

      <article className="mt-20 grid items-end gap-8 border-t border-[var(--line)] pt-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="aspect-[16/10] bg-[var(--muted)]" role="img" aria-label="Espacio para la portada" />
        <div>
          <p className="meta">{meta}</p>
          <h1 className="display mt-4 text-4xl md:text-6xl">
            <Link href={`/posts/${featured.slug}`} className="hover:text-[var(--accent)]">
              {featured.title}
            </Link>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-6 text-[var(--muted-foreground)]">{featured.excerpt}</p>
          <Link href={`/posts/${featured.slug}`} className="btn-line btn-line-arrow mt-8">
            Leer más
          </Link>
        </div>
      </article>

      <section className="mt-20">
        <h2 className="meta">Portafolio</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {works.slice(0, 2).map((work) => (
            <Link key={work.slug} href="/portafolio" className="group block border border-[var(--line)]">
              <span className="block aspect-[16/10] bg-[var(--muted)]" />
              <span className="block p-6">
                <span className="meta">{work.year}</span>
                <span className="display mt-2 block text-2xl group-hover:text-[var(--accent)]">{work.title}</span>
              </span>
            </Link>
          ))}
        </div>
        <Link href="/portafolio" className="btn-line btn-line-arrow mt-6">
          Ver todo
        </Link>
      </section>
    </div>
  )
}
