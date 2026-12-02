import Link from 'next/link'
import { CoverImage } from '@/components/cover-image'
import type { PublicPost } from '@/lib/posts'

export function pickSuggestions(article: PublicPost, related: PublicPost[], published: PublicPost[]) {
  if (related.length > 0) return related.slice(0, 6)
  const rest = published.filter((item) => item.slug !== article.slug)
  const sameLine = rest.filter((item) => item.categoria?.slug && item.categoria.slug === article.categoria?.slug)
  const same = new Set(sameLine.map((item) => item.slug))
  return [...sameLine, ...rest.filter((item) => !same.has(item.slug))].slice(0, 6)
}

export function SuggestedArticles({ articles }: { articles: PublicPost[] }) {
  if (articles.length === 0) return null

  return (
    <nav aria-label="Suggested" className="hidden lg:sticky lg:top-24 lg:block lg:border-l lg:border-[var(--line)] lg:pl-8">
      <p className="meta">Suggested</p>
      <ul className="mt-5 space-y-3">
        {articles.map((item) => (
          <li key={item.slug}>
            <Link href={`/posts/${item.slug}`} className="group grid grid-cols-[4.5rem_1fr] items-center gap-3">
              <CoverImage src={item.cover} alt="" sizes="72px" className="aspect-[4/3] w-full object-cover" />
              <span className="text-sm leading-6 group-hover:text-[var(--accent)]">{item.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
