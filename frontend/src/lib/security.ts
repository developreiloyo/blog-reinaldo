const PUBLIC_PATHS = ['api/posts', 'api/categorias', 'api/tags', 'api/series', 'api/newsletter']

export function isPublicPath(path: string): boolean {
  return PUBLIC_PATHS.some((p) => path === p || path.startsWith(p + '/'))
}

export function isTokenExpired(token: string): boolean {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(Buffer.from(payload, 'base64').toString())
    return !exp || Date.now() >= exp * 1000
  } catch {
    return true
  }
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

export function isSafeMethod(method: string): boolean {
  return SAFE_METHODS.has(method.toUpperCase())
}

export function isSameOrigin(originHeader: string | null, siteUrl: string | undefined): boolean {
  if (!originHeader) return true   // same-origin requests don't send Origin
  if (!siteUrl) return true        // not configured — skip check (dev convenience)
  return originHeader === siteUrl
}

export function buildForwardHeaders(
  source: { get(name: string): string | null },
  token?: string,
): Headers {
  const headers = new Headers()

  const contentType = source.get('content-type')
  if (contentType) headers.set('content-type', contentType)

  const accept = source.get('accept')
  if (accept) headers.set('accept', accept)

  if (token) headers.set('authorization', `Bearer ${token}`)

  const clientIp = source.get('x-forwarded-for')?.split(',')[0].trim()
  if (clientIp) headers.set('x-forwarded-for', clientIp)

  return headers
}
