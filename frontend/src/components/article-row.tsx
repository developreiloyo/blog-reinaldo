import Link from 'next/link'
import type { Article } from '@/lib/site'
import { lineBySlug } from '@/lib/site'

export function ArticleRow({ article }: { article: Article }) {
  const line = lineBySlug(article.line)
  const meta = line ? `${line.name} — ${article.date}` : article.date

  return (
    <li className="border-t border-[var(--line)] py-5">
      <Link href={`/posts/${article.slug}`} className="display text-2xl hover:text-[var(--accent)]">
        {article.title}
      </Link>
      <p className="meta mt-2">{meta}</p>
    </li>
  )
}
