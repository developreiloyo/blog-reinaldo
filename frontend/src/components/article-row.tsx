import Image from 'next/image'
import Link from 'next/link'
import type { Article } from '@/lib/site'
import { lineBySlug } from '@/lib/site'

export function ArticleRow({ article }: { article: Article }) {
  const line = lineBySlug(article.line)
  const meta = line ? `${line.name} — ${article.date}` : article.date

  return (
    <li className="border-t border-[var(--line)] py-5">
      <Link href={`/posts/${article.slug}`} className="grid gap-4 sm:grid-cols-[9rem_1fr] sm:items-center">
        <Image
          src={article.image}
          alt={article.imageAlt}
          width={1280}
          height={720}
          className="aspect-[16/10] w-full object-cover"
        />
        <span>
          <span className="display block text-2xl hover:text-[var(--accent)]">{article.title}</span>
          <span className="meta mt-2 block">{meta}</span>
        </span>
      </Link>
    </li>
  )
}
