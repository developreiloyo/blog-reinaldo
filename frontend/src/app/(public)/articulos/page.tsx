import type { Metadata } from 'next'
import { ArticleRow } from '@/components/article-row'
import { articles } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Artículos',
}

export default function ArticlesPage() {
  return (
    <div className="mx-auto max-w-[960px] px-4 pb-8 md:px-8">
      <h1 className="font-[family-name:var(--font-lora)] text-4xl font-normal">Artículos</h1>
      <ul className="mt-10">
        {articles.map((article) => (
          <ArticleRow key={article.slug} article={article} />
        ))}
      </ul>
    </div>
  )
}
