import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { buildForwardHeaders, isPublicPath, isSafeMethod, isSameOrigin } from '@/lib/security'

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://backend:8000'

async function forwardRequest(request: NextRequest, path: string, token?: string) {
  const url = `${BACKEND_URL}/${path}`

  return fetch(url, {
    method: request.method,
    headers: buildForwardHeaders(request.headers, token),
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

const COOKIE_BASE = {
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
} as const

async function handler(request: NextRequest, params: { path: string[] }) {
  const path = params.path.join('/')
  const cookieStore = await cookies()
  let token = cookieStore.get('access_token')?.value
  let rotatedTokens: { access: string; refresh?: string } | null = null

  if (!isSafeMethod(request.method) && !isSameOrigin(request.headers.get('origin'), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ detail: 'Forbidden' }, { status: 403 })
  }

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
        rotatedTokens = { access: data.access, refresh: data.refresh }
        response = await forwardRequest(request, path, token)
      }
    }
  }

  const body = await response.text()
  const nextResponse = new NextResponse(body, {
    status: response.status,
    headers: { 'Content-Type': response.headers.get('Content-Type') ?? 'application/json' },
  })

  if (rotatedTokens) {
    const secure = process.env.NODE_ENV === 'production'
    nextResponse.cookies.set('access_token', rotatedTokens.access, {
      ...COOKIE_BASE,
      secure,
      maxAge: 60 * 30,          // 30 min — matches SIMPLE_JWT ACCESS_TOKEN_LIFETIME
    })
    if (rotatedTokens.refresh) {
      nextResponse.cookies.set('refresh_token', rotatedTokens.refresh, {
        ...COOKIE_BASE,
        secure,
        maxAge: 60 * 60 * 24 * 7, // 7 days — matches SIMPLE_JWT REFRESH_TOKEN_LIFETIME
      })
    }
  }

  return nextResponse
}
