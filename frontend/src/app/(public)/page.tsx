import Link from 'next/link'
import { articles, articlesByDate, articlesByLine, lines, lineBySlug, works } from '@/lib/site'

export default function HomePage() {
  const ordered = articlesByDate()
  const featured = ordered[0]
  const rest = ordered.slice(1)
  const line = lineBySlug(featured.line)

  const featuredWork = works[0]
  const otherWorks = works.slice(1)

  return (
    <>
      <div className="md:hidden">
        <section className="bg-[#141414] px-5 py-8 text-white">
          <p className="meta text-white/70">{featuredWork.year}</p>
          <h1 className="display mt-4 text-[2.4rem] leading-none">{featuredWork.title}</h1>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/80">{featuredWork.summary}</p>
          <Link href="/portafolio" className="btn-line btn-line-arrow btn-line-inverse mt-8">
            Ver proyecto
          </Link>
        </section>

        <div className="shell py-8">
          <div className="flex items-baseline justify-between gap-4">
            <p className="meta">Líneas</p>
            <p className="meta">{works.length} proyectos</p>
          </div>
          <nav className="mt-4 flex flex-wrap gap-2" aria-label="Líneas">
            {lines.map((item) => (
              <Link key={item.slug} href={`/categorias/${item.slug}`} className="chip">
                {item.name}
              </Link>
            ))}
          </nav>

          <ul className="mt-10 space-y-12">
            {otherWorks.map((work) => (
              <li key={work.slug}>
                <div className="flex h-36 items-end bg-[#141414] p-4">
                  <p className="meta text-white">{work.year}</p>
                </div>
                <p className="meta mt-4">{work.year}</p>
                <h2 className="display mt-2 text-3xl">{work.title}</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">{work.summary}</p>
                <Link href="/portafolio" className="btn-line btn-line-arrow mt-5">
                  Ver detalles
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="hidden md:block">
      <div className="border-b border-[var(--line)] bg-[var(--muted)]">
        <div className="shell flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="meta">
            <span className="mr-2 inline-block h-1.5 w-1.5 bg-[var(--accent)] align-middle" />
            Tecnología, crecimiento personal e idiomas
          </p>
          <p className="meta">{articles.length} entradas</p>
        </div>
      </div>

      <div className="shell py-16">
        <section className="grid items-stretch gap-12 lg:grid-cols-2">
          <div className="flex flex-col justify-between gap-10">
            <div>
              <p className="meta">Archivo</p>
              <h1 className="display mt-3 text-4xl md:text-6xl">Escritura y ensayos.</h1>
              <p className="reading mt-6 max-w-xl text-[var(--muted-foreground)]">
                Soy Reinaldo Loyo. Escribo sobre tecnología, crecimiento personal e idiomas.
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-3">
              <div className="bg-[var(--muted)] p-4">
                <dt className="display text-3xl">{articles.length}</dt>
                <dd className="meta mt-2">Textos</dd>
              </div>
              <div className="bg-[var(--muted)] p-4">
                <dt className="display text-3xl">{String(lines.length).padStart(2, '0')}</dt>
                <dd className="meta mt-2">Líneas</dd>
              </div>
              <div className="bg-[var(--muted)] p-4">
                <dt className="display text-3xl">{String(works.length).padStart(2, '0')}</dt>
                <dd className="meta mt-2">Trabajos</dd>
              </div>
            </dl>
          </div>
          <figure className="flex flex-col">
            <div className="min-h-80 flex-1 bg-[var(--muted)]" role="img" aria-label="Espacio para la portada" />
            <figcaption className="meta border border-t-0 border-[var(--line)] px-4 py-3">
              La portada entra cuando haya una imagen propia
            </figcaption>
          </figure>
        </section>

        <nav className="mt-14 flex flex-wrap gap-2" aria-label="Líneas">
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

        <article className="mt-14 bg-[var(--muted)] p-6 md:p-10">
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="meta">
                <span className="bg-[var(--accent)] px-2 py-1 text-white">Texto destacado</span>
                <span className="ml-3">{line?.name}</span>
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
            </div>
            <p className="reading text-[var(--muted-foreground)] lg:col-span-4">{line?.description}</p>
          </div>
        </article>

        <section className="mt-16">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="meta text-[var(--accent)]">Por fecha</p>
              <h2 className="display mt-2 text-3xl">Archivo</h2>
            </div>
            <p className="meta">{rest.length} más</p>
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

      <section className="border-t border-[var(--line)] bg-[var(--muted)]">
        <div className="shell grid gap-8 py-16 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="meta text-[var(--accent)]">Suscripción</p>
            <h2 className="display mt-2 text-3xl">Cuando haya un texto nuevo.</h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-[var(--muted-foreground)]">
              El alta pide confirmación por correo antes de quedar activa. Hasta entonces, los textos se leen en el archivo.
            </p>
          </div>
          <div className="lg:col-span-5">
            <Link href="/articulos" className="btn-solid">
              Ver el archivo
            </Link>
          </div>
        </div>
      </section>
      </div>
    </>
  )
}
