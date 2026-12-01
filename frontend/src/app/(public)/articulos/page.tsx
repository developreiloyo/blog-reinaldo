import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { Pagination } from '@/components/pagination'
import { pageFromQuery, paginate } from '@/lib/pagination'
import { articles, articlesByDate, lines, lineBySlug } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Articles',
  description: 'Writing by Reinaldo Loyo on technology, personal growth, and languages.',
}

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: requested } = await searchParams
  if (requested === '1') redirect('/articulos')

  const ordered = articlesByDate()
  const featuredArticle = ordered[0]
  const listing = paginate(ordered.slice(1), pageFromQuery(requested), 3)
  if (!listing.ok) notFound()

  const featured = listing.page === 1 ? featuredArticle : undefined
  const featuredLine = featured ? lineBySlug(featured.line) : undefined
  const rows = listing.items

  return (
    <>
      <section className="border-b border-[var(--line)]">
        <div className="shell py-12 md:py-16">
          <p className="meta">Archive</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <h1 className="display text-5xl md:text-7xl">Articles</h1>
            <div className="flex items-center gap-4 pb-1">
              <p className="meta">{articles.length} articles</p>
              <Link href="/busca" className="chip">
                Search
              </Link>
            </div>
          </div>
          <ul className="mt-10 grid border-t border-[var(--line)] sm:grid-cols-3">
            {lines.map((item) => (
              <li
                key={item.slug}
                className="border-b border-[var(--line)] py-5 sm:border-b-0 sm:border-r sm:px-6 sm:first:pl-0 sm:last:border-r-0 sm:last:pr-0"
              >
                <Link href={`/categorias/${item.slug}`} className="group block">
                  <p className="meta">{item.name}</p>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">
                    {item.description}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="shell py-12">
        {featured ? (
        <article className="grid bg-[var(--muted)] lg:grid-cols-2">
          <div className="relative min-h-72">
            <Image
              src={featured.image}
              alt={featured.imageAlt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center p-6 md:p-10 lg:p-12">
          <div className="flex flex-wrap items-center gap-3">
            <span className="bg-[var(--accent)] px-2 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-white">
              Featured
            </span>
            <p className="meta">
              {featuredLine ? featuredLine.name : null}
              {featuredLine ? <span className="px-2">—</span> : null}
              {featured.date}
            </p>
          </div>
          <h2 className="display mt-4 text-3xl md:text-4xl">
            <Link href={`/posts/${featured.slug}`} className="hover:text-[var(--accent)]">
              {featured.title}
            </Link>
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--muted-foreground)]">{featured.excerpt}</p>
          <Link href={`/posts/${featured.slug}`} className="btn-line btn-line-arrow mt-8 self-start">
            Read
          </Link>
          </div>
        </article>
        ) : null}

        <section className="mt-16">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="meta text-[var(--accent)]">By date</p>
              <h2 className="display mt-2 text-3xl">The archive</h2>
            </div>
            <p className="meta">
              {listing.page} of {listing.pages}
            </p>
          </div>
          <ul className="mt-6 space-y-2">
            {rows.map((article) => {
              const itemLine = lineBySlug(article.line)
              return (
                <li key={article.slug} className="bg-[var(--muted)] p-4 md:p-6">
                  <div className="grid gap-4 lg:grid-cols-12 lg:items-center">
                    <Image
                      src={article.image}
                      alt={article.imageAlt}
                      width={1280}
                      height={720}
                      className="aspect-[16/10] w-full object-cover lg:col-span-3"
                    />
                    <p className="meta lg:col-span-2">{article.date}</p>
                    <div className="lg:col-span-5">
                      {itemLine ? <p className="meta">{itemLine.name}</p> : null}
                      <h3 className="display mt-2 text-2xl">
                        <Link href={`/posts/${article.slug}`} className="hover:text-[var(--accent)]">
                          {article.title}
                        </Link>
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">{article.excerpt}</p>
                    </div>
                    <Link href={`/posts/${article.slug}`} className="btn-line btn-line-arrow lg:col-span-2 lg:justify-self-end">
                      Read
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
          <Pagination pathname="/articulos" page={listing.page} pages={listing.pages} />
        </section>
      </div>
    </>
  )
}
