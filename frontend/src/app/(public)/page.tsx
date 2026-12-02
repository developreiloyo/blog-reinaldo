import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { CoverImage } from '@/components/cover-image'
import { Pagination } from '@/components/pagination'
import { pageFromQuery, paginate } from '@/lib/pagination'
import { getCategories, getPublishedPosts, postMeta, type PublicPost } from '@/lib/posts'

function HomeBanner({ items }: { items: PublicPost[] }) {
  const [lead, ...side] = items.slice(0, 3)
  if (!lead) return null

  return (
    <section aria-label="Recent writing" className="shell pt-8 pb-6 md:pt-10 md:pb-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:grid-rows-[auto_auto] lg:gap-x-8 lg:gap-y-5">
        <Link
          href={`/posts/${lead.slug}`}
          aria-label={lead.title}
          className="order-1 block lg:col-start-1 lg:row-start-1"
        >
          <CoverImage
            src={lead.cover}
            alt={lead.title}
            priority
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="aspect-[16/9] w-full object-cover"
          />
        </Link>
        <div className="order-3 lg:relative lg:col-start-2 lg:row-start-1">
          <div className="grid gap-4 lg:absolute lg:inset-0 lg:grid-rows-2">
          {side.map((article) => {
            return (
              <Link
                key={article.slug}
                href={`/posts/${article.slug}`}
                className="group grid min-h-28 grid-cols-[8.5rem_1fr] items-stretch gap-4 sm:grid-cols-[46%_1fr] lg:min-h-0"
              >
                <CoverImage
                  src={article.cover}
                  alt={article.title}
                  sizes="(min-width: 1024px) 22vw, 40vw"
                  className="aspect-[16/9] h-full w-full object-cover lg:aspect-auto"
                />
                <span className="flex flex-col justify-center">
                  <span className="meta">{article.categoria?.name}</span>
                  <h2 className="display mt-2 text-xl group-hover:text-[var(--accent)] md:text-2xl">{article.title}</h2>
                </span>
              </Link>
            )
          })}
          </div>
        </div>
        <div className="order-2 lg:col-start-1 lg:row-start-2">
          <p className="meta">{postMeta(lead)}</p>
          <h1 className="display mt-2 text-3xl md:text-4xl">
            <Link href={`/posts/${lead.slug}`} className="hover:text-[var(--accent)]">
              {lead.title}
            </Link>
          </h1>
          <Link href={`/posts/${lead.slug}`} className="btn-line btn-line-arrow mt-5 w-fit">
            Read
          </Link>
        </div>
      </div>
    </section>
  )
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: requested } = await searchParams
  if (requested === '1') redirect('/')

  const ordered = await getPublishedPosts()
  const categories = await getCategories()
  const listing = paginate(ordered, pageFromQuery(requested), 8)
  if (!listing.ok) notFound()

  return (
    <>
      <HomeBanner items={ordered} />

      <section className="shell border-t border-[var(--line)] py-8 md:py-10">
        <div className="flex items-end justify-between gap-6">
          <h2 className="display text-3xl md:text-5xl">Articles</h2>
          <p className="meta">{ordered.length} articles</p>
        </div>

        <nav className="mt-8 flex flex-wrap gap-2" aria-label="Lines">
          <span className="chip chip-active">All ({ordered.length})</span>
          {categories.map((item) => (
            <Link key={item.slug} href={`/categorias/${item.slug}`} className="chip">
              {item.name}
              <span className="text-[var(--muted-foreground)]">
                ({ordered.filter((post) => post.categoria?.slug === item.slug).length})
              </span>
            </Link>
          ))}
          <Link href="/busca" className="chip">
            Search
          </Link>
        </nav>

        <ul className="mt-10 grid gap-2 md:grid-cols-2">
          {listing.items.length === 0 ? (
            <li className="text-sm text-[var(--muted-foreground)]">No published articles yet.</li>
          ) : null}
          {listing.items.map((article) => {
            return (
              <li key={article.slug} className="flex flex-col bg-[var(--muted)]">
                <CoverImage src={article.cover} alt={article.title} className="aspect-[16/9] w-full object-cover" />
                <div className="flex flex-1 flex-col p-6 md:p-8">
                <p className="meta">{postMeta(article)}</p>
                <h3 className="display mt-3 text-2xl md:text-3xl">
                  <Link href={`/posts/${article.slug}`} className="hover:text-[var(--accent)]">
                    {article.title}
                  </Link>
                </h3>
                <p className="mt-3 flex-1 text-sm leading-6 text-[var(--muted-foreground)]">{article.excerpt}</p>
                <Link href={`/posts/${article.slug}`} className="btn-line btn-line-arrow mt-6 w-fit">
                  Read
                </Link>
                </div>
              </li>
            )
          })}
        </ul>
        {listing.pages > 1 ? <Pagination pathname="/" page={listing.page} pages={listing.pages} /> : null}
      </section>
    </>
  )
}
