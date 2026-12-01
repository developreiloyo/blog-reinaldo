import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { CoverImage } from '@/components/cover-image'
import { getPost, getRelatedPosts, postMeta } from '@/lib/posts'

type Params = { slug: string }

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://mikai.blog').replace(/\/$/, '')
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const article = await getPost(slug)
  if (!article) return { title: 'Article' }
  return {
    title: article.seo_title || article.title,
    description: article.seo_description || article.excerpt,
    alternates: { canonical: `${siteUrl()}/posts/${article.slug}` },
  }
}

export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const article = await getPost(slug)
  if (!article) notFound()
  const related = (await getRelatedPosts(slug)) ?? []
  const nonce = (await headers()).get('x-nonce') ?? undefined
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.published_at,
    ...(article.author ? { author: { '@type': 'Person', name: article.author } } : {}),
    mainEntityOfPage: `${siteUrl()}/posts/${article.slug}`,
    ...(article.cover ? { image: article.cover } : {}),
  }

  return (
    <div className="shell py-12 md:py-16">
      <script nonce={nonce} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }} />
      <article>
        {article.cover ? (
          <CoverImage
            src={article.cover}
            alt={article.title}
            priority
            className="aspect-[16/9] w-full object-cover md:aspect-[2/1]"
          />
        ) : null}
        <div className="mt-8 grid items-start gap-12 lg:mt-12 lg:grid-cols-[minmax(0,46rem)_minmax(16rem,1fr)] lg:gap-16">
          <div>
            <p className="meta">{postMeta(article)}</p>
            <h1 className="display mt-4 text-4xl md:text-6xl">{article.title}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--muted-foreground)]">{article.excerpt}</p>
            <div className="article-html reading mt-8" dangerouslySetInnerHTML={{ __html: article.content_html ?? '' }} />
          </div>
          {related.length > 0 ? (
            <aside className="border-t border-[var(--line)] pt-8 lg:sticky lg:top-24 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <h2 className="meta">Related</h2>
              <ul className="mt-5 space-y-5">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/posts/${item.slug}`} className="group block">
                      <CoverImage src={item.cover} alt={item.title} className="aspect-[16/10] w-full object-cover" />
                      <span className="display mt-3 block text-xl group-hover:text-[var(--accent)]">{item.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
        </div>
      </article>
    </div>
  )
}
