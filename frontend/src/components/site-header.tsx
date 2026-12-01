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
    <header className="sticky top-0 z-20 border-b border-white/15 bg-[#141414] text-white md:border-[var(--line)] md:bg-[var(--background)] md:text-[var(--foreground)]">
      <div className="shell flex h-16 items-center justify-between gap-6 md:h-20">
        <Link href="/" aria-label="mikai.blog" className="text-white md:text-[var(--foreground)]" onClick={() => setOpen(false)}>
          <span aria-hidden="true" className="logo-mark h-12 md:h-16" />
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

        <div className="flex items-center gap-2">
          <Link
            href="/busca"
            aria-label="Buscar"
            className="grid h-9 w-9 place-items-center border border-white md:hidden"
          >
            <SearchIcon />
          </Link>
          <ThemeToggle className="border-white text-white md:border-[var(--foreground)] md:text-[var(--foreground)]" />
          <button
            type="button"
            className="grid h-9 w-9 place-items-center border border-white md:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open ? (
        <nav id="menu-movil" className="border-t border-white/15 bg-[#141414] px-5 pb-6 md:hidden" aria-label="Principal móvil">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="meta block py-3 text-white" onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  )
}

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
      <circle cx="6.5" cy="6.5" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M10 10.2 13 13" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

function MenuIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
      <path d="M2 4h11M2 7.5h11M2 11h11" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
      <path d="M3.5 3.5 11.5 11.5M11.5 3.5 3.5 11.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}
