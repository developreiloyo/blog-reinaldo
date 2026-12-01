import type { Metadata } from 'next'
import { ArticleRow } from '@/components/article-row'
import { articlesByDate, lineBySlug, type Article } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Search',
  robots: { index: false, follow: false },
}

type SearchParams = { q?: string }

function fold(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

function textOf(article: Article) {
  const line = lineBySlug(article.line)
  const body = article.body.flatMap((block) => (block.type === 'ul' ? block.items : [block.text]))
  return [article.title, article.excerpt, line?.name ?? '', ...body].join(' ')
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { q } = await searchParams
  const query = (q ?? '').trim()
  const needle = fold(query)
  const results = needle ? articlesByDate().filter((article) => fold(textOf(article)).includes(needle)) : []

  return (
    <div className="shell py-16">
      <p className="meta">Archive</p>
      <h1 className="display mt-3 text-4xl md:text-5xl">Search</h1>
      <form action="/busca" className="mt-8 flex max-w-xl gap-2">
        <label className="sr-only" htmlFor="q">
          Text to search
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="A word from the title or the text"
          className="w-full border border-[var(--foreground)] bg-transparent px-4 py-3 text-base outline-none focus:border-[var(--accent)]"
        />
        <button type="submit" className="btn-line shrink-0">
          Search
        </button>
      </form>

      {query ? (
        results.length > 0 ? (
          <>
            <p className="meta mt-10">
              {results.length} {results.length === 1 ? 'article' : 'articles'}
            </p>
            <ul className="mt-4 border-b border-[var(--line)]">
              {results.map((article) => (
                <ArticleRow key={article.slug} article={article} />
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-10 text-sm leading-6 text-[var(--muted-foreground)]">No article matches “{query}”.</p>
        )
      ) : (
        <p className="mt-6 max-w-md text-sm leading-6 text-[var(--muted-foreground)]">
          Type a word from the title or the text.
        </p>
      )}
    </div>
  )
}
