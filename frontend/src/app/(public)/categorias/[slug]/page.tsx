import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { ArticleRow } from '@/components/article-row'
import { Pagination } from '@/components/pagination'
import { pageFromQuery, paginate } from '@/lib/pagination'
import { getCategory } from '@/lib/posts'

type Params = { slug: string }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const line = await getCategory(slug)
  if (!line) return { title: 'Line' }
  return {
    title: line.name,
    description: line.description,
    robots: line.posts?.length ? undefined : { index: false, follow: true },
  }
}

export default async function LinePage({
  params,
  searchParams,
}: {
  params: Promise<Params>
  searchParams: Promise<{ page?: string }>
}) {
  const { slug } = await params
  const { page: requested } = await searchParams
  const line = await getCategory(slug)
  if (!line) notFound()
  if (requested === '1') redirect(`/categorias/${line.slug}`)

  const listing = paginate(line.posts ?? [], pageFromQuery(requested))
  if (!listing.ok) notFound()

  return (
    <div className="shell py-16">
      <p className="meta">Line</p>
      <h1 className="display mt-3 text-4xl md:text-5xl">{line.name}</h1>
      {line.description ? <p className="mt-4 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">{line.description}</p> : null}
      {listing.total === 0 ? (
        <p className="mt-8 text-sm text-[var(--muted-foreground)]">There are no articles in this line yet.</p>
      ) : (
        <>
          <ul className="mt-10">
            {listing.items.map((article) => (
              <ArticleRow key={article.slug} article={article} />
            ))}
          </ul>
          <Pagination pathname={`/categorias/${line.slug}`} page={listing.page} pages={listing.pages} />
        </>
      )}
    </div>
  )
}
