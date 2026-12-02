import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  async rewrites() {
    const backend = process.env.BACKEND_URL || 'http://127.0.0.1:8000'
    return [{ source: '/media/:path*', destination: `${backend}/media/:path*` }]
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'mikai.blog', pathname: '/media/**' },
      { protocol: 'https', hostname: 'www.mikai.blog', pathname: '/media/**' },
      { protocol: 'http', hostname: 'backend', pathname: '/media/**' },
      { protocol: 'http', hostname: 'localhost', pathname: '/media/**' },
      { protocol: 'http', hostname: '127.0.0.1', pathname: '/media/**' },
    ],
  },
}

export default nextConfig
