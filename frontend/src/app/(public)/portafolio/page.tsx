import type { Metadata } from 'next'
import Image from 'next/image'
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
            <Image
              src={work.image}
              alt={work.imageAlt}
              width={1280}
              height={720}
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="p-6 md:p-8">
              <p className="meta">{work.year}</p>
              <h2 className="display mt-2 text-2xl md:text-3xl">{work.title}</h2>
              <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">{work.summary}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
