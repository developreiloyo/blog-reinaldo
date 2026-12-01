import Link from 'next/link'
import { listingHref } from '@/lib/pagination'

export function Pagination({ pathname, page, pages }: { pathname: string; page: number; pages: number }) {
  if (pages < 1) return null

  const previous = page > 1 ? listingHref(pathname, page - 1) : undefined
  const next = page < pages ? listingHref(pathname, page + 1) : undefined

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center gap-2">
      <p className="sr-only">
        Page {page} of {pages}
      </p>
      <Step href={previous}>Previous</Step>
      {Array.from({ length: pages }, (_, index) => {
        const number = index + 1
        if (number === page) {
          return (
            <span key={number} aria-current="page" className="chip chip-active">
              {number}
            </span>
          )
        }
        return (
          <Link key={number} href={listingHref(pathname, number)} className="chip">
            {number}
          </Link>
        )
      })}
      <Step href={next}>Next</Step>
    </nav>
  )
}

function Step({ href, children }: { href?: string; children: string }) {
  if (!href) {
    return (
      <span
        aria-disabled="true"
        className="inline-flex items-center border border-[var(--line)] px-4 py-[0.7rem] text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]"
      >
        {children}
      </span>
    )
  }

  return (
    <Link href={href} className="btn-line">
      {children}
    </Link>
  )
}
