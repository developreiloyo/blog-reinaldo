import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { articleBySlug, articles, lineBySlug, type ArticleBlock } from '@/lib/site'

function ArticleBody({ blocks }: { blocks: ArticleBlock[] }) {
  return (
    <div className="reading mt-8 space-y-5">
      {blocks.map((block) => {
        if (block.type === 'h2') {
          return (
            <h2 key={block.text} className="display pt-6 text-2xl md:text-3xl">
              {block.text}
            </h2>
          )
        }
        if (block.type === 'ul') {
          return (
            <ul key={block.items[0]} className="list-disc space-y-2 pl-5">
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )
        }
        return <p key={block.text}>{block.text}</p>
      })}
    </div>
  )
}

type Params = { slug: string }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const article = articleBySlug(slug)
  if (!article) return { title: 'Article' }
  return { title: article.title, description: article.excerpt }
}

export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const article = articleBySlug(slug)
  if (!article) notFound()
  const line = lineBySlug(article.line)
  const meta = line ? `${line.name} — ${article.date}` : article.date
  const related = articles.filter((item) => item.slug !== article.slug).slice(0, 3)

  return (
    <div className="shell py-12 md:py-16">
      <article>
        <Image
          src={article.image}
          alt={article.imageAlt}
          width={1600}
          height={900}
          priority
          className="aspect-[16/9] w-full object-cover md:aspect-[2/1]"
        />
        <div className="mt-8 grid items-start gap-12 lg:mt-12 lg:grid-cols-[minmax(0,46rem)_minmax(16rem,1fr)] lg:gap-16">
          <div>
            <p className="meta">{meta}</p>
            <h1 className="display mt-4 text-4xl md:text-6xl">{article.title}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--muted-foreground)]">{article.excerpt}</p>
            <ArticleBody blocks={article.body} />
          </div>
          <aside className="border-t border-[var(--line)] pt-8 lg:sticky lg:top-24 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <h2 className="meta">Related</h2>
            <ul className="mt-5 space-y-5">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link href={`/posts/${item.slug}`} className="group block">
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      width={1280}
                      height={720}
                      className="aspect-[16/10] w-full object-cover"
                    />
                    <span className="display mt-3 block text-xl group-hover:text-[var(--accent)]">{item.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </article>
    </div>
  )
}
