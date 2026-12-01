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
  const related = articles.filter((item) => item.slug !== article.slug).slice(0, 2)

  return (
    <div className="mx-auto max-w-[960px] px-4 pb-8 md:px-8">
      <div className="max-w-[40rem]">
      <p className="text-sm">Artículo</p>
      {line ? <p className="mt-8 text-sm text-[#9A5B4A]">{line.name}</p> : null}
      <p className="mt-1 text-sm text-[#8A8A8A]">{article.date}</p>
      <h1 className="mt-3 font-[family-name:var(--font-lora)] text-4xl font-normal leading-tight md:text-5xl">
        {article.title}
      </h1>
      <p className="mt-6 text-base leading-7 text-[#6F6F6F]">{article.excerpt}</p>
      <div className="mt-8 space-y-5 font-[family-name:var(--font-lora)] text-lg leading-8">
        {article.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      </div>

      <section className="mt-16 max-w-[40rem]">
        <h2 className="text-sm">Artículos relacionados</h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2">
          {related.map((item) => (
            <li key={item.slug}>
              <Link href={`/posts/${item.slug}`} className="group">
                <span className="block aspect-[5/3] bg-[#E7E2D8]" />
                <span className="mt-3 block text-sm group-hover:underline">{item.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
