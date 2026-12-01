export function isTokenExpired(token: string): boolean {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(Buffer.from(payload, 'base64').toString())
    return !exp || Date.now() >= exp * 1000
  } catch {
    return true
  }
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
