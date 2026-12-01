import type { Metadata } from 'next'
import { ArticleRow } from '@/components/article-row'
import { articles } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Artículos',
}

export default function ArticlesPage() {
  return (
    <div className="shell py-16">
      <h1 className="display text-4xl md:text-5xl">Artículos</h1>
      <ul className="mt-10">
        {articles.map((article) => (
          <ArticleRow key={article.slug} article={article} />
        ))}
      </ul>
    </div>
  )
}
