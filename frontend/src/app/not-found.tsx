import Link from 'next/link'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="shell flex-1 py-16">
        <p className="meta">404</p>
        <h1 className="display mt-3 text-4xl">Esta página no existe</h1>
        <Link href="/" className="btn-line mt-8">
          Volver al inicio
        </Link>
      </div>
      <SiteFooter />
    </div>
  )
}
