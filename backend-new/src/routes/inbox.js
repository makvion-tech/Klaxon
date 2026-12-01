import { Router } from 'express'
import { requireRole } from '../auth.js'
import { HttpError, pageParams, likeTerm } from '../util.js'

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

  function list(table, statuses, dto, searchCols, from = table) {
    return (req, res) => {
      const { page, limit, offset } = pageParams(req.query)
      const where = []
      const args = []
      if (statuses.includes(req.query.status)) { where.push(`${table}.status = ?`); args.push(req.query.status) }
      if (req.query.search) {
        where.push('(' + searchCols.map(c => `${table}.${c} LIKE ? ESCAPE '\\'`).join(' OR ') + ')')
        searchCols.forEach(() => args.push(likeTerm(req.query.search)))
      }
      const clause = where.length ? `WHERE ${where.join(' AND ')}` : ''
      const total = db.prepare(`SELECT COUNT(*) n FROM ${from} ${clause}`).get(...args).n
      const rows = db.prepare(`SELECT ${table}.*${table === 'reviews' ? ', p.name AS product_name' : ''} FROM ${from} ${clause} ORDER BY ${table}.created_at DESC, ${table}.id DESC LIMIT ? OFFSET ?`).all(...args, limit, offset)
      res.json({ items: rows.map(dto), total, page, pages: Math.max(1, Math.ceil(total / limit)) })
    }
  }

  function setStatus(table, statuses, dto) {
    return (req, res) => {
      const status = req.body?.status
      if (!statuses.includes(status)) throw new HttpError(400, 'Choose a valid status.')
      const info = db.prepare(`UPDATE ${table} SET status = ? WHERE id = ?`).run(status, Number(req.params.id))
      if (!info.changes) throw new HttpError(404, 'That item no longer exists.')
      res.json({ item: dto(db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(Number(req.params.id))) })
    }
  }

  const remove = table => (req, res) => {
    const info = db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(Number(req.params.id))
    if (!info.changes) throw new HttpError(404, 'That item no longer exists.')
    res.json({ ok: true })
  }

  const eStatus = ['new', 'read', 'replied', 'archived']
  const rStatus = ['pending', 'approved', 'rejected']
  r.get('/enquiries', list('enquiries', eStatus, enquiryDto, ['name', 'email', 'company', 'product', 'country', 'message']))
  r.patch('/enquiries/:id', setStatus('enquiries', eStatus, enquiryDto))
  r.delete('/enquiries/:id', remove('enquiries'))
  r.get('/reviews', list('reviews', rStatus, reviewDto, ['name', 'company', 'comment'], 'reviews LEFT JOIN products p ON p.id = reviews.product_id'))
  r.patch('/reviews/:id', setStatus('reviews', rStatus, reviewDto))
  r.delete('/reviews/:id', remove('reviews'))
  return r
}
