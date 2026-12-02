import type { Metadata } from 'next'
import Link from 'next/link'
import { CoverImage } from '@/components/cover-image'
import { works } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Portfolio',
  description: 'Work by Reinaldo Loyo: web, automation, data, networks, and servers.',
}

export default function PortfolioPage() {
  return (
    <div className="shell py-16">
      <p className="meta">Work</p>
      <h1 className="display mt-3 text-4xl md:text-5xl">Selected work</h1>
      <p className="reading mt-6 max-w-xl text-[var(--muted-foreground)]">
        Six pieces to see the craft: the site, the platform, and the work on networks and servers.
      </p>
      <ul className="mt-10 grid gap-2 md:grid-cols-2">
        {works.map((work) => (
          <li key={work.slug} className="bg-[var(--muted)]">
            <Link href={`/portafolio/${work.slug}`} className="group block">
              <CoverImage src={work.image} alt={work.imageAlt} className="aspect-[16/9] w-full object-cover" />
              <span className="block p-6 md:p-8">
                <span className="meta">{work.year}</span>
                <span className="display mt-2 block text-2xl group-hover:text-[var(--accent)] md:text-3xl">{work.title}</span>
                <span className="mt-3 block text-sm leading-6 text-[var(--muted-foreground)]">{work.summary}</span>
                <span className="btn-line btn-line-arrow mt-6">Read</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
