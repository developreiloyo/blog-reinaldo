import assert from 'node:assert/strict'
import { test } from 'node:test'
import { listingHref, pageFromQuery, paginate } from './pagination.ts'

const items = ['a', 'b', 'c', 'd', 'e']

test('the first page keeps the page size', () => {
  const result = paginate(items, 1, 2)
  assert.deepEqual(result.items, ['a', 'b'])
  assert.equal(result.pages, 3)
  assert.equal(result.ok, true)
})

test('the last page keeps the remainder', () => {
  const result = paginate(items, 3, 2)
  assert.deepEqual(result.items, ['e'])
  assert.equal(result.ok, true)
})

test('a page past the end is rejected', () => {
  assert.equal(paginate(items, 4, 2).ok, false)
})

test('a missing query means the first page and a broken query is rejected', () => {
  assert.equal(pageFromQuery(undefined), 1)
  assert.equal(Number.isNaN(pageFromQuery('0')), true)
  assert.equal(Number.isNaN(pageFromQuery('2a')), true)
})

test('an empty list stays on page one without pages', () => {
  const result = paginate([], 1, 2)
  assert.equal(result.ok, true)
  assert.equal(result.pages, 0)
  assert.deepEqual(result.items, [])
})

test('page one omits the query and later pages keep it', () => {
  assert.equal(listingHref('/articulos', 1), '/articulos')
  assert.equal(listingHref('/articulos', 2), '/articulos?page=2')
})
