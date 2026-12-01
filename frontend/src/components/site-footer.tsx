import Link from 'next/link'
import { getCategories } from '@/lib/posts'

const pages = [
  { href: '/', label: 'Home' },
  { href: '/articulos', label: 'Articles' },
  { href: '/sobre', label: 'About' },
  { href: '/portafolio', label: 'Portfolio' },
  { href: '/busca', label: 'Search' },
]

const contacts = [
  {
    label: 'Email',
    href: 'mailto:reinaldoloyo@gmail.com',
    external: false,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" />
        <path d="M3 7l9 7 9-7" />
      </svg>
    ),
  },
  {
    label: 'GitHub',
    href: 'https://github.com/developreiloyo',
    external: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.866-.013-1.7-2.782.603-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.091-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.741 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/reinaldoloyo/',
    external: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M4.98 3.5C4.98 4.88 3.88 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.5 8.5h4V24h-4V8.5zM8.5 8.5h3.84v2.11h.05c.53-1.01 1.84-2.08 3.79-2.08 4.05 0 4.8 2.67 4.8 6.14V24h-4v-6.86c0-1.64-.03-3.74-2.28-3.74-2.28 0-2.63 1.78-2.63 3.62V24h-4V8.5z" />
      </svg>
    ),
  },
]

export async function SiteFooter() {
  const lines = await getCategories()

  return (
    <footer className="mt-auto border-t border-[var(--line)]">
      <div className="shell py-12 md:py-16">
        <div className="grid gap-12 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <span role="img" aria-label="mikai.blog" className="logo-mark h-24 text-[var(--foreground)]" />
            <p className="mt-5 max-w-sm text-sm leading-6 text-[var(--muted-foreground)]">
              Writing on technology, personal growth, and languages.
            </p>
            <p className="meta mt-6">Read — Learn — Share</p>
          </div>

          <nav className="md:col-span-3" aria-label="Map">
            <p className="meta">Map</p>
            <ul className="mt-5 space-y-3">
              {pages.map((page) => (
                <li key={page.href}>
                  <Link href={page.href} className="text-sm hover:text-[var(--accent)]">
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-4">
            <nav aria-label="Lines">
              <p className="meta">Lines</p>
              <ul className="mt-5 space-y-4">
                {lines.map((line) => (
                  <li key={line.slug}>
                    <Link href={`/categorias/${line.slug}`} className="group block">
                      <span className="block text-sm group-hover:text-[var(--accent)]">{line.name}</span>
                      <span className="mt-1 block text-sm leading-6 text-[var(--muted-foreground)]">{line.description}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-6 border-t border-[var(--line)] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="meta">© 2026 Reinaldo Loyo</p>
          <ul className="flex gap-2" aria-label="Contact">
            {contacts.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  aria-label={item.label}
                  {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="flex h-12 w-12 items-center justify-center border border-[var(--foreground)] hover:bg-[var(--foreground)] hover:text-[var(--background)]"
                >
                  {item.icon}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
