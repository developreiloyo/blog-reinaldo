'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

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
    <header>
      <div className="mx-auto flex max-w-[960px] items-center justify-between px-4 py-8 md:px-8">
        <Link href="/" className="text-sm text-[#1C1C1C]" onClick={() => setOpen(false)}>
          mikai.blog
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-[#1C1C1C] md:flex" aria-label="Principal">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={isCurrent(pathname, link.href) ? 'underline decoration-[#1C1C1C] underline-offset-4' : ''}
              aria-current={isCurrent(pathname, link.href) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="text-sm text-[#1C1C1C] md:hidden"
          aria-expanded={open}
          aria-controls="menu-movil"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Cerrar' : 'Menú'}
        </button>
      </div>

      {open ? (
        <nav id="menu-movil" className="px-4 pb-6 md:hidden" aria-label="Principal móvil">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="block py-2 text-sm text-[#1C1C1C]" onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  )
}
