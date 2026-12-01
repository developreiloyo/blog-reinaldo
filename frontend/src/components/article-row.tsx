import Link from 'next/link'
import type { Article } from '@/lib/site'
import { lineBySlug } from '@/lib/site'

export function ArticleRow({ article }: { article: Article }) {
  const line = lineBySlug(article.line)
  return (
    <li className="grid gap-2 border-t border-[#E6E6E6] py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline">
      <div>
        <Link
          href={`/posts/${article.slug}`}
          className="font-[family-name:var(--font-lora)] text-xl text-[#1C1C1C] hover:underline"
        >
          {article.title}
        </Link>
        {line ? <p className="mt-1 text-sm text-[#9A5B4A]">{line.name}</p> : null}
      </div>
      <p className="text-sm text-[#8A8A8A]">{article.date}</p>
    </li>
  )
}
