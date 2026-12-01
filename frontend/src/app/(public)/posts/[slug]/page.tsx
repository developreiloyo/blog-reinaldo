import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { articleBySlug, articles, lineBySlug } from '@/lib/site'

type Params = { slug: string }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const article = articleBySlug(slug)
  if (!article) return { title: 'Artículo' }
  return { title: article.title, description: article.excerpt }
}

export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const article = articleBySlug(slug)
  if (!article) notFound()
  const line = lineBySlug(article.line)
  const meta = line ? `${line.name} — ${article.date}` : article.date
  const related = articles.filter((item) => item.slug !== article.slug).slice(0, 2)

  return (
    <div className="shell py-16">
      <article className="max-w-[40rem]">
        <p className="meta">{meta}</p>
        <h1 className="display mt-4 text-4xl md:text-5xl">{article.title}</h1>
        <p className="mt-6 text-base leading-7 text-[var(--muted-foreground)]">{article.excerpt}</p>
        <div className="reading mt-8 space-y-5">
          {article.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </article>

      <section className="mt-20">
        <h2 className="meta">Relacionados</h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2">
          {related.map((item) => (
            <li key={item.slug}>
              <Link href={`/posts/${item.slug}`} className="group block border border-[var(--line)]">
                <span className="block aspect-[16/10] bg-[var(--muted)]" />
                <span className="display block p-6 text-xl group-hover:text-[var(--accent)]">{item.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
