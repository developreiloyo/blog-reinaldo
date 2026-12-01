import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArticleRow } from '@/components/article-row'
import { articlesByLine, lineBySlug } from '@/lib/site'

type Params = { slug: string }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const line = lineBySlug(slug)
  if (!line) return { title: 'Línea' }
  return { title: line.name, description: line.description }
}

export default async function LinePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const line = lineBySlug(slug)
  if (!line) notFound()
  const items = articlesByLine(line.slug)

  return (
    <div className="shell py-16">
      <p className="meta">Línea</p>
      <h1 className="display mt-3 text-4xl md:text-5xl">{line.name}</h1>
      {items.length === 0 ? (
        <p className="mt-8 text-sm text-[var(--muted-foreground)]">Todavía no hay artículos en esta línea.</p>
      ) : (
        <ul className="mt-10">
          {items.map((article) => (
            <ArticleRow key={article.slug} article={article} />
          ))}
        </ul>
      )}
    </div>
  )
}
