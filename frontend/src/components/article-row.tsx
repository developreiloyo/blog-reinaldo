import Link from 'next/link'
import { CoverImage } from '@/components/cover-image'
import { postMeta, type PublicPost } from '@/lib/posts'

export function ArticleRow({ article }: { article: PublicPost }) {
  return (
    <li className="border-t border-[var(--line)] py-5">
      <Link href={`/posts/${article.slug}`} className="grid gap-4 sm:grid-cols-[9rem_1fr] sm:items-center">
        <CoverImage src={article.cover} alt={article.title} className="aspect-[16/10] w-full object-cover" />
        <span>
          <span className="display block text-2xl hover:text-[var(--accent)]">{article.title}</span>
          <span className="meta mt-2 block">{postMeta(article)}</span>
        </span>
      </Link>
    </li>
  )
}
