import { Router } from 'express'
import { requireRole } from '../auth.js'
import { HttpError, intId, pageParams, likeTerm } from '../util.js'

const enquiryDto = e => ({
  id: e.id, kind: e.kind, name: e.name, email: e.email, phone: e.phone, company: e.company,
  product: e.product, country: e.country, quantity: e.quantity, message: e.message, status: e.status, createdAt: e.created_at,
})
const reviewDto = v => ({
  id: v.id, name: v.name, company: v.company, country: v.country, rating: v.rating,
  comment: v.comment, email: v.email, product: v.product_name || '', status: v.status, createdAt: v.created_at,
})

// Customer enquiries and reviews, for admin and support roles.
export default function inboxRoutes({ db }) {
  const r = Router()
  r.use(requireRole('admin', 'support'))

  const eStatus = ['new', 'read', 'replied', 'archived']
  const rStatus = ['pending', 'approved', 'rejected']

  // cfg: table name (also the SQL alias), allowed statuses, row mapper, searchable columns, extra select/join
  function list({ table, statuses, dto, search, select = `${table}.*`, join = '' }) {
    return async (req, res) => {
      const { page, limit, offset } = pageParams(req.query)
      const args = []
      const ph = v => { args.push(v); return `$${args.length}` }
      const where = []
      if (statuses.includes(req.query.status)) where.push(`${table}.status = ${ph(req.query.status)}`)
      if (req.query.search) {
        const t = ph(likeTerm(req.query.search))
        where.push('(' + search.map(c => `${table}.${c} ILIKE ${t}`).join(' OR ') + ')')
      }
      const clause = where.length ? `WHERE ${where.join(' AND ')}` : ''
      const total = (await db.get(`SELECT COUNT(*)::int AS n FROM ${table} ${join} ${clause}`, args)).n
      const rows = await db.all(
        `SELECT ${select} FROM ${table} ${join} ${clause} ORDER BY ${table}.created_at DESC, ${table}.id DESC LIMIT ${ph(limit)} OFFSET ${ph(offset)}`, args)
      res.json({ items: rows.map(dto), total, page, pages: Math.max(1, Math.ceil(total / limit)) })
    }
  }

  const setStatus = (table, statuses, dto, select = '*', join = '') => async (req, res) => {
    const status = req.body?.status
    if (!statuses.includes(status)) throw new HttpError(400, 'Choose a valid status.')
    const id = intId(req.params.id)
    const done = await db.run(`UPDATE ${table} SET status = $1 WHERE id = $2`, [status, id])
    if (!done.rowCount) throw new HttpError(404, 'That item no longer exists.')
    const row = await db.get(`SELECT ${select} FROM ${table} ${join} WHERE ${table}.id = $1`, [id])
    res.json({ item: dto(row) })
  }

  const remove = table => async (req, res) => {
    const done = await db.run(`DELETE FROM ${table} WHERE id = $1`, [intId(req.params.id)])
    if (!done.rowCount) throw new HttpError(404, 'That item no longer exists.')
    res.json({ ok: true })
  }

  const reviewJoin = 'LEFT JOIN products p ON p.id = reviews.product_id'
  const reviewSelect = 'reviews.*, p.name AS product_name'

  r.get('/enquiries', list({ table: 'enquiries', statuses: eStatus, dto: enquiryDto, search: ['name', 'email', 'company', 'product', 'country', 'message'] }))
  r.patch('/enquiries/:id', setStatus('enquiries', eStatus, enquiryDto))
  r.delete('/enquiries/:id', remove('enquiries'))
  r.get('/reviews', list({ table: 'reviews', statuses: rStatus, dto: reviewDto, search: ['name', 'company', 'comment'], select: reviewSelect, join: reviewJoin }))
  r.patch('/reviews/:id', setStatus('reviews', rStatus, reviewDto, reviewSelect, reviewJoin))
  r.delete('/reviews/:id', remove('reviews'))
  return r
}
