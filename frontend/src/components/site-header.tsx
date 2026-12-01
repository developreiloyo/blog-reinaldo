'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ThemeToggle } from '@/components/theme-toggle'

const links = [
  { href: '/', label: 'Inicio' },
  { href: '/articulos', label: 'Artículos' },
  { href: '/sobre', label: 'Quién soy' },
  { href: '/portafolio', label: 'Portafolio' },
]

function isCurrent(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--background)]">
      <div className="shell flex h-20 items-center justify-between gap-6">
        <Link href="/" className="text-sm font-semibold tracking-tight" onClick={() => setOpen(false)}>
          mikai.blog
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Principal">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={
                isCurrent(pathname, link.href)
                  ? 'meta text-[var(--foreground)] underline decoration-[var(--foreground)] underline-offset-4'
                  : 'meta'
              }
              aria-current={isCurrent(pathname, link.href) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            className="meta md:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Cerrar' : 'Menú'}
          </button>
        </div>
      </div>

      {open ? (
        <nav id="menu-movil" className="shell pb-6 md:hidden" aria-label="Principal móvil">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="meta block py-2" onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  )
}
