export type PublicTerm = {
  name: string
  slug: string
}

export type PublicPost = {
  title: string
  slug: string
  excerpt: string
  content_html?: string
  language: string
  published_at: string
  seo_title: string
  seo_description: string
  cover: string
  author: string
  categoria: PublicTerm | null
  tags: PublicTerm[]
  serie: { title: string; slug: string; series_order: number | null } | null
}

export type PublicCategory = PublicTerm & {
  description: string
  posts?: PublicPost[]
}

type Page<T> = {
  count: number
  next: string | null
  results: T[]
}

function backend() {
  return (process.env.BACKEND_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')
}

export function formatPostDate(value: string) {
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(value))
}

export function postMeta(post: PublicPost) {
  const date = post.published_at ? formatPostDate(post.published_at) : ''
  return post.categoria ? `${post.categoria.name} — ${date}` : date
}

async function read<T>(path: string): Promise<T | null> {
  const response = await fetch(`${backend()}${path}`, { cache: 'no-store' })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Backend responded ${response.status} for ${path}`)
  return response.json() as Promise<T>
}

export async function getPublishedPosts(filters: Record<string, string> = {}) {
  const params = new URLSearchParams(filters)
  let url: string | null = `${backend()}/api/posts/?${params}`
  const posts: PublicPost[] = []
  for (let page = 0; page < 20 && url; page += 1) {
    const response = await fetch(url, { cache: 'no-store' })
    if (!response.ok) throw new Error(`Backend responded ${response.status} for posts`)
    const body = (await response.json()) as Page<PublicPost>
    posts.push(...body.results)
    url = body.next
  }
  return posts
}

export function getPost(slug: string) {
  return read<PublicPost>(`/api/posts/${slug}/`)
}

export function getRelatedPosts(slug: string) {
  return read<PublicPost[]>(`/api/posts/${slug}/relacionados/`)
}

export async function getCategories() {
  try {
    return (await read<PublicCategory[]>('/api/categorias/')) ?? []
  } catch {
    return []
  }
}

export function getCategory(slug: string) {
  return read<PublicCategory>(`/api/categorias/${slug}/`)
}
