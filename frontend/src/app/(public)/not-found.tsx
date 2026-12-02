import Link from 'next/link'

export default function PublicNotFound() {
  return (
    <div className="shell flex-1 py-16">
      <p className="meta">404</p>
      <h1 className="display mt-3 text-4xl">This page does not exist</h1>
      <Link href="/" className="btn-line mt-8">
        Back home
      </Link>
    </div>
  )
}
