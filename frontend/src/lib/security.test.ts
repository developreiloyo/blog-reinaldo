import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildForwardHeaders, isPublicPath, isSafeMethod, isSameOrigin, isTokenExpired } from './security'

function token(payload: Record<string, unknown>) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `header.${body}.signature`
}

test('an expired access token is rejected', () => {
  const exp = Math.floor(Date.now() / 1000) - 60
  assert.equal(isTokenExpired(token({ exp })), true)
})

test('a token that still has time left is accepted', () => {
  const exp = Math.floor(Date.now() / 1000) + 600
  assert.equal(isTokenExpired(token({ exp })), false)
})

test('a token without expiry or with a broken payload is rejected', () => {
  assert.equal(isTokenExpired(token({})), true)
  assert.equal(isTokenExpired('not-a-jwt'), true)
})

test('CSRF: same-origin and safe methods are allowed, cross-origin mutating requests are rejected', () => {
  const site = 'https://mikai.blog'

  // safe methods always pass regardless of origin
  assert.equal(isSafeMethod('GET'), true)
  assert.equal(isSafeMethod('HEAD'), true)
  assert.equal(isSafeMethod('OPTIONS'), true)
  assert.equal(isSafeMethod('POST'), false)
  assert.equal(isSafeMethod('DELETE'), false)

  // no Origin header → same-origin request → allow
  assert.equal(isSameOrigin(null, site), true)
  // matching Origin → allow
  assert.equal(isSameOrigin(site, site), true)
  // cross-site Origin → reject
  assert.equal(isSameOrigin('https://evil.com', site), false)
  // siteUrl not configured → skip check → allow
  assert.equal(isSameOrigin('https://evil.com', undefined), true)
  assert.equal(isSameOrigin('https://evil.com', ''), true)
})

test('public paths match exact or sub-resource, never a loose prefix', () => {
  assert.equal(isPublicPath('api/posts'), true)
  assert.equal(isPublicPath('api/posts/my-article'), true)
  assert.equal(isPublicPath('api/newsletter/confirmar/abc123'), true)
  assert.equal(isPublicPath('api/posts-admin'), false)
  assert.equal(isPublicPath('api/admin/posts'), false)
  assert.equal(isPublicPath('api/admin/posts/1/publicar'), false)
})

test('the proxy forwards only content type, accept, its own bearer and the first client ip', () => {
  const source = new Headers({
    cookie: 'sessionid=secret',
    authorization: 'Bearer from-the-browser',
    'content-type': 'application/json',
    accept: 'application/json',
    'x-forwarded-for': '203.0.113.5, 10.0.0.8',
    'x-evil': '1',
  })

  const headers = buildForwardHeaders(source, 'server-token')

  assert.equal(headers.get('cookie'), null)
  assert.equal(headers.get('x-evil'), null)
  assert.equal(headers.get('authorization'), 'Bearer server-token')
  assert.equal(headers.get('content-type'), 'application/json')
  assert.equal(headers.get('accept'), 'application/json')
  assert.equal(headers.get('x-forwarded-for'), '203.0.113.5')
})
