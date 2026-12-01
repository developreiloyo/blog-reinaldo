export const ARTICLES_PER_PAGE = 2

export function pageFromQuery(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value
  if (raw == null || raw === '') return 1
  if (!/^[1-9]\d*$/.test(raw)) return Number.NaN
  return Number(raw)
}

export function paginate<T>(items: T[], page: number, perPage = ARTICLES_PER_PAGE) {
  const total = items.length
  const pages = total === 0 ? 0 : Math.ceil(total / perPage)
  const ok = Number.isInteger(page) && page >= 1 && (pages === 0 ? page === 1 : page <= pages)
  const start = ok && page > 0 ? (page - 1) * perPage : 0

  return {
    items: ok ? items.slice(start, start + perPage) : [],
    page,
    pages,
    total,
    ok,
  }
}

export function listingHref(pathname: string, page: number) {
  return page <= 1 ? pathname : `${pathname}?page=${page}`
}
