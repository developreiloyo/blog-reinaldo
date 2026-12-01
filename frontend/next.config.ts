import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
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
