import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildForwardHeaders, isTokenExpired } from './security'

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
