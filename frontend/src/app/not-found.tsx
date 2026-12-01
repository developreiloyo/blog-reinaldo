import Link from 'next/link'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1C1C1C]">
      <SiteHeader />
      <div className="mx-auto w-full max-w-[960px] flex-1 px-4 py-16 md:px-8">
        <p className="text-sm text-[#8A8A8A]">404</p>
        <h1 className="mt-3 font-[family-name:var(--font-lora)] text-4xl font-normal">Esta página no existe</h1>
        <Link href="/" className="mt-8 inline-block text-sm underline underline-offset-4">
          Volver al inicio
        </Link>
      </div>
      <SiteFooter />
    </div>
  )
}
