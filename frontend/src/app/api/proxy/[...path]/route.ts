import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://backend:8000'

// Endpoints that don't require JWT
const PUBLIC_PATHS = ['api/posts', 'api/categorias', 'api/tags', 'api/series', 'api/newsletter']

function isPublicPath(path: string): boolean {
  return PUBLIC_PATHS.some((p) => path.startsWith(p))
}

async function forwardRequest(request: NextRequest, path: string, token?: string) {
  const url = `${BACKEND_URL}/${path}`
  const headers = new Headers(request.headers)
  headers.delete('host')

  if (token) headers.set('Authorization', `Bearer ${token}`)

  return fetch(url, {
    method: request.method,
    headers,
    body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
    // @ts-expect-error — Next.js streaming
    duplex: 'half',
  })
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handler(request, await params)
}
export async function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handler(request, await params)
}
export async function PUT(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handler(request, await params)
}
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handler(request, await params)
}
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handler(request, await params)
}

async function handler(request: NextRequest, params: { path: string[] }) {
  const path = params.path.join('/')
  const cookieStore = await cookies()
  let token = cookieStore.get('access_token')?.value

  if (!token && !isPublicPath(path)) {
    return NextResponse.json({ detail: 'Authentication required' }, { status: 401 })
  }

  let response = await forwardRequest(request, path, token)

  // Silent token refresh on 401
  if (response.status === 401 && token) {
    const refreshToken = cookieStore.get('refresh_token')?.value
    if (refreshToken) {
      const refreshRes = await fetch(`${BACKEND_URL}/api/auth/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken }),
      })
      if (refreshRes.ok) {
        const data = await refreshRes.json()
        token = data.access
        response = await forwardRequest(request, path, token)
      }
    }
  }

  const body = await response.text()
  return new NextResponse(body, {
    status: response.status,
    headers: { 'Content-Type': response.headers.get('Content-Type') ?? 'application/json' },
  })
}
