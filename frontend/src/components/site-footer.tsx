import Link from 'next/link'

const links = [
  { href: '/', label: 'Inicio' },
  { href: '/articulos', label: 'Artículos' },
  { href: '/portafolio', label: 'Portafolio' },
]

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--line)]">
      <div className="shell py-10 md:flex md:items-baseline md:justify-between">
        <div className="flex items-center justify-between md:block">
          <span role="img" aria-label="mikai.blog" className="logo-mark h-14 text-[var(--foreground)]" />
          <p className="meta md:hidden">© 2026</p>
        </div>
        <p className="meta mt-6 md:mt-0">Leer — Aprender — Compartir</p>
        <nav className="mt-4 flex gap-5 md:hidden" aria-label="Pie">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="meta">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
