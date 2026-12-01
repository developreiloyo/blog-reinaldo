import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { CoverImage } from '@/components/cover-image'
import { Pagination } from '@/components/pagination'
import { pageFromQuery, paginate } from '@/lib/pagination'
import { formatPostDate, getCategories, getPublishedPosts, postMeta } from '@/lib/posts'

export const metadata: Metadata = {
  title: 'Articles',
  description: 'Writing by Reinaldo Loyo on technology, personal growth, and languages.',
}

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: requested } = await searchParams
  if (requested === '1') redirect('/articulos')

  const ordered = await getPublishedPosts()
  const categories = await getCategories()
  const featuredArticle = ordered[0]
  const listing = paginate(ordered.slice(1), pageFromQuery(requested), 3)
  if (!listing.ok) notFound()

  const featured = listing.page === 1 ? featuredArticle : undefined
  const rows = listing.items

  return (
    <>
      <section className="border-b border-[var(--line)]">
        <div className="shell py-12 md:py-16">
          <p className="meta">Archive</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <h1 className="display text-5xl md:text-7xl">Articles</h1>
            <div className="flex items-center gap-4 pb-1">
              <p className="meta">{ordered.length} articles</p>
              <Link href="/busca" className="chip">
                Search
              </Link>
            </div>
          </div>
          <ul className="mt-10 grid border-t border-[var(--line)] sm:grid-cols-3">
            {categories.map((item) => (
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
          <CoverImage
            src={featured.cover}
            alt={featured.title}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="aspect-[16/9] h-full min-h-72 w-full object-cover"
          />
          <div className="flex flex-col justify-center p-6 md:p-10 lg:p-12">
          <div className="flex flex-wrap items-center gap-3">
            <span className="bg-[var(--accent)] px-2 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-white">
              Featured
            </span>
            <p className="meta">{postMeta(featured)}</p>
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
            {listing.pages > 0 ? (
              <p className="meta">
                {listing.page} of {listing.pages}
              </p>
            ) : null}
          </div>
          <ul className="mt-6 space-y-2">
            {rows.length === 0 && !featured ? (
              <li className="text-sm text-[var(--muted-foreground)]">No published articles yet.</li>
            ) : null}
            {rows.map((article) => {
              return (
                <li key={article.slug} className="bg-[var(--muted)] p-4 md:p-6">
                  <div className="grid gap-4 lg:grid-cols-12 lg:items-center">
                    <CoverImage
                      src={article.cover}
                      alt={article.title}
                      className="aspect-[16/10] w-full object-cover lg:col-span-3"
                    />
                    <p className="meta lg:col-span-2">{formatPostDate(article.published_at)}</p>
                    <div className="lg:col-span-5">
                      {article.categoria ? <p className="meta">{article.categoria.name}</p> : null}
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
          {listing.pages > 1 ? <Pagination pathname="/articulos" page={listing.page} pages={listing.pages} /> : null}
        </section>
      </div>
    </>
  )
}
