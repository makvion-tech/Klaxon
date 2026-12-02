export class HttpError extends Error {
  constructor(status, message, code) {
    super(message)
    this.status = status
    this.code = code
  }
}

export const slugify = s =>
  String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'item'

// table is always an internal constant, never user input
export async function uniqueSlug(db, table, base, excludeId = 0) {
  let slug = base
  let i = 2
  while (await db.get(`SELECT 1 FROM ${table} WHERE slug = $1 AND id <> $2`, [slug, excludeId])) {
    slug = `${base}-${i++}`
  }
  return slug
}

// Turns a URL id into a whole number, or a clean "not found" instead of a database error
export function intId(v, what = 'item') {
  const n = Number(v)
  if (!Number.isInteger(n) || n < 1 || n > 2147483647) throw new HttpError(404, `That ${what} no longer exists.`)
  return n
}

export function text(body, field, label, { max = 200, required = false } = {}) {
  let v = body?.[field]
  if (v === undefined || v === null) v = ''
  if (typeof v !== 'string') throw new HttpError(400, `${label} must be text.`)
  v = v.trim()
  if (required && !v) throw new HttpError(400, `${label} is required.`)
  if (v.length > max) throw new HttpError(400, `${label} must be ${max} characters or fewer.`)
  return v
}

export const toBool = v => v === true || v === 'true' || v === '1' || v === 1 || v === 'on'

export const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 254

export function checkPassword(p) {
  if (typeof p !== 'string' || p.length < 10) throw new HttpError(400, 'Password must be at least 10 characters.')
  if (p.length > 128) throw new HttpError(400, 'Password must be 128 characters or fewer.')
  if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) throw new HttpError(400, 'Password must include at least one letter and one number.')
}

export function pageParams(query, defaultLimit = 20) {
  const page = Math.max(1, parseInt(query.page, 10) || 1)
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || defaultLimit))
  return { page, limit, offset: (page - 1) * limit }
}

export const likeTerm = s => `%${String(s).replace(/[\\%_]/g, c => '\\' + c)}%`
