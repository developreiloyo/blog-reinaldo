import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { articles, articlesByDate, articlesByLine, lines, lineBySlug } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Artículos',
  description: 'Textos de Reinaldo Loyo sobre tecnología, crecimiento personal e idiomas.',
}

export default function ArticlesPage() {
  const ordered = articlesByDate()
  const featured = ordered[0]
  const rest = ordered.slice(1)
  const featuredLine = lineBySlug(featured.line)

  return (
    <>
      <section className="border-b border-[var(--line)]">
        <div className="shell grid items-center gap-8 py-8 lg:grid-cols-2 lg:gap-16 lg:py-16">
          <figure className="lg:order-2">
            <Image
              src="/hero-articulos.jpg"
              alt="Cuaderno abierto, un sobre terracota, una regla y un trazo de edificios sobre papel claro."
              width={1600}
              height={900}
              priority
              className="aspect-[16/9] w-full object-cover"
            />
            <figcaption className="meta mt-3">Composición del archivo</figcaption>
          </figure>
          <div className="lg:order-1">
            <p className="meta">Archivo</p>
            <h1 className="display mt-3 text-4xl md:text-6xl">Artículos</h1>
            <p className="reading mt-6 max-w-xl text-[var(--muted-foreground)]">
              Soy Reinaldo Loyo. Escribo sobre tecnología, crecimiento personal e idiomas.
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-3">
              <div className="bg-[var(--muted)] p-4">
                <dt className="display text-3xl">{articles.length}</dt>
                <dd className="meta mt-2">Textos</dd>
              </div>
              <div className="bg-[var(--muted)] p-4">
                <dt className="display text-3xl">{String(lines.length).padStart(2, '0')}</dt>
                <dd className="meta mt-2">Líneas</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <div className="shell py-12">
        <nav className="flex flex-wrap gap-2" aria-label="Líneas">
          <span className="chip chip-active">Todos ({articles.length})</span>
          {lines.map((item) => (
            <Link key={item.slug} href={`/categorias/${item.slug}`} className="chip">
              {item.name}
              <span className="text-[var(--muted-foreground)]">({articlesByLine(item.slug).length})</span>
            </Link>
          ))}
          <Link href="/busca" className="chip">
            Buscar
          </Link>
        </nav>

        <article className="mt-12 bg-[var(--muted)] p-6 md:p-10">
          <p className="meta">
            <span className="bg-[var(--accent)] px-2 py-1 text-white">Texto destacado</span>
            {featuredLine ? <span className="ml-3">{featuredLine.name}</span> : null}
            <span className="ml-3">{featured.date}</span>
          </p>
          <h2 className="display mt-4 text-3xl md:text-4xl">
            <Link href={`/posts/${featured.slug}`} className="hover:text-[var(--accent)]">
              {featured.title}
            </Link>
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--muted-foreground)]">{featured.excerpt}</p>
          <Link href={`/posts/${featured.slug}`} className="btn-line btn-line-arrow mt-8">
            Leer
          </Link>
        </article>

        <section className="mt-16">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="meta text-[var(--accent)]">Por fecha</p>
              <h2 className="display mt-2 text-3xl">El archivo</h2>
            </div>
            <p className="meta">
              {ordered.length} de {articles.length}
            </p>
          </div>
          <ul className="mt-6 space-y-2">
            {rest.map((article) => {
              const itemLine = lineBySlug(article.line)
              return (
                <li key={article.slug} className="bg-[var(--muted)] p-6">
                  <div className="grid gap-4 lg:grid-cols-12 lg:items-baseline">
                    <p className="meta lg:col-span-3">{article.date}</p>
                    <div className="lg:col-span-7">
                      {itemLine ? <p className="meta">{itemLine.name}</p> : null}
                      <h3 className="display mt-2 text-2xl">
                        <Link href={`/posts/${article.slug}`} className="hover:text-[var(--accent)]">
                          {article.title}
                        </Link>
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">{article.excerpt}</p>
                    </div>
                    <Link href={`/posts/${article.slug}`} className="btn-line btn-line-arrow lg:col-span-2 lg:justify-self-end">
                      Leer
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </>
  )
}
