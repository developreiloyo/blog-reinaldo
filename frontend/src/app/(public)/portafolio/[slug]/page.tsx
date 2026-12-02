import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CoverImage } from '@/components/cover-image'
import { workBySlug, works } from '@/lib/site'

type Params = { slug: string }

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://mikai.blog').replace(/\/$/, '')
}

export function generateStaticParams() {
  return works.map((work) => ({ slug: work.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const work = workBySlug(slug)
  if (!work) return { title: 'This page does not exist' }
  return {
    title: work.title,
    description: work.summary,
    alternates: { canonical: `${siteUrl()}/portafolio/${work.slug}` },
  }
}

export default async function WorkPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const work = workBySlug(slug)
  if (!work) notFound()
  const others = works.filter((item) => item.slug !== work.slug)

  return (
    <div className="shell py-12 md:py-16">
      <Link href="/portafolio" className="meta hover:text-[var(--foreground)]">
        Portfolio
      </Link>
      <article className="mt-8">
        <CoverImage
          src={work.image}
          alt={work.imageAlt}
          priority
          sizes="(min-width: 1024px) 72rem, 100vw"
          className="aspect-[16/9] w-full object-cover md:aspect-[2/1]"
        />
        <p className="meta mt-8">{work.year}</p>
        <h1 className="display mt-3 text-4xl md:text-6xl">{work.title}</h1>
        <p className="reading mt-6 max-w-2xl text-[var(--muted-foreground)]">{work.summary}</p>
        <div className="reading mt-8 max-w-2xl space-y-6">
          {work.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <ul className="mt-10 max-w-2xl border-t border-[var(--line)] pt-6">
          {work.points.map((point) => (
            <li key={point} className="border-b border-[var(--line)] py-3 text-sm leading-6">
              {point}
            </li>
          ))}
        </ul>
      </article>
      <aside className="mt-16 border-t border-[var(--line)] pt-8">
        <h2 className="meta">Other work</h2>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {others.map((item) => (
            <li key={item.slug}>
              <Link href={`/portafolio/${item.slug}`} className="group block bg-[var(--muted)]">
                <CoverImage src={item.image} alt="" className="aspect-[16/9] w-full object-cover" />
                <span className="block p-5">
                  <span className="meta">{item.year}</span>
                  <span className="display mt-2 block text-xl group-hover:text-[var(--accent)]">{item.title}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
