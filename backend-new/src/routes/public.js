import { Router } from 'express'
import { HttpError, text, emailOk, pageParams, likeTerm } from '../util.js'
import { PRODUCT_SELECT, productDto } from './products.js'

// Endpoints the public website uses. No sign-in; only published content is exposed.
// Responses use the shape the website pages already expect: { data, pagination }.
export default function publicRoutes({ db, formLimiter }) {
  const r = Router()

  const feedbackFor = id => db.prepare(
    "SELECT id, name, rating, comment, created_at AS createdAt FROM reviews WHERE product_id = ? AND status = 'approved' ORDER BY created_at DESC, id DESC",
  ).all(id)

  function publicProduct(p, detail = false) {
    const stats = db.prepare("SELECT COUNT(*) n, AVG(rating) a FROM reviews WHERE product_id = ? AND status = 'approved'").get(p.id)
    const out = {
      ...productDto(p),
      imageUrl: p.image_url,
      isFeatured: !!p.featured,
      isAvailable: true,
      avgRating: stats.a ? Math.round(stats.a * 100) / 100 : 0,
      _count: { feedbacks: stats.n },
    }
    if (detail) out.feedbacks = feedbackFor(p.id)
    return out
  }

  const truthy = v => v === '1' || v === 'true'

  r.get('/products', (req, res) => {
    const { page, limit, offset } = pageParams(req.query, 12)
    const where = ['p.published = 1']
    const args = []
    if (req.query.category) { where.push('c.slug = ?'); args.push(String(req.query.category)) }
    if (truthy(req.query.featured)) where.push('p.featured = 1')
    if (req.query.search) {
      where.push("(p.name LIKE ? ESCAPE '\\' OR p.origin LIKE ? ESCAPE '\\' OR p.description LIKE ? ESCAPE '\\')")
      const t = likeTerm(req.query.search)
      args.push(t, t, t)
    }
    const clause = `WHERE ${where.join(' AND ')}`
    const total = db.prepare(`SELECT COUNT(*) n FROM products p JOIN categories c ON c.id = p.category_id ${clause}`).get(...args).n
    const rows = db.prepare(`${PRODUCT_SELECT} ${clause} ORDER BY p.featured DESC, p.name LIMIT ? OFFSET ?`).all(...args, limit, offset)
    res.json({ data: rows.map(p => publicProduct(p)), pagination: { total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) } })
  })

  r.get('/products/featured', (req, res) => {
    const limit = Math.min(24, Math.max(1, parseInt(req.query.limit, 10) || 6))
    const rows = db.prepare(`${PRODUCT_SELECT} WHERE p.published = 1 AND p.featured = 1 ORDER BY p.updated_at DESC LIMIT ?`).all(limit)
    res.json({ data: rows.map(p => publicProduct(p)) })
  })

  r.get('/products/:slug', (req, res) => {
    const p = db.prepare(`${PRODUCT_SELECT} WHERE p.slug = ? AND p.published = 1`).get(req.params.slug)
    if (!p) throw new HttpError(404, 'Product not found.')
    res.json({ data: publicProduct(p, true) })
  })

  r.get('/categories', (_req, res) => {
    const rows = db.prepare(`SELECT c.id, c.name, c.slug, c.description,
      (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.published = 1) productCount
      FROM categories c ORDER BY c.name`).all()
    res.json({ data: rows })
  })

  // Approved reviews / testimonials (also available as /feedback)
  const approved = (_req, res) => {
    const rows = db.prepare(`SELECT r.id, r.name, r.company, r.country, r.rating, r.comment, r.created_at AS createdAt, p.name AS productName
      FROM reviews r LEFT JOIN products p ON p.id = r.product_id
      WHERE r.status = 'approved' ORDER BY r.created_at DESC, r.id DESC LIMIT 50`).all()
    res.json({ data: rows })
  }
  r.get('/reviews', approved)
  r.get('/feedback', approved)

  // "website" is a hidden field real visitors never fill in; bots often do.
  const isBot = req => typeof req.body?.website === 'string' && req.body.website.trim() !== ''

  const productFromBody = body => {
    if (body.productId === undefined || body.productId === null || body.productId === '') return null
    const p = db.prepare('SELECT id, name FROM products WHERE id = ? AND published = 1').get(Number(body.productId))
    if (!p) throw new HttpError(404, 'That product is not available.')
    return p
  }

  // Contact form and "Request a quote" form (also available as /inquiries)
  const submitEnquiry = (req, res) => {
    if (isBot(req)) return res.status(201).json({ ok: true })
    const b = req.body
    const email = text(b, 'email', 'Email', { max: 254, required: true })
    if (!emailOk(email)) throw new HttpError(400, 'Enter a valid email address.')
    const product = productFromBody(b)
    const quantity = text(b, 'quantity', 'Quantity', { max: 100 })
    const kind = b.kind === 'quote' || product || quantity ? 'quote' : 'enquiry'
    db.prepare('INSERT INTO enquiries (kind, name, email, phone, company, country, quantity, product, message) VALUES (?,?,?,?,?,?,?,?,?)').run(
      kind,
      text(b, 'name', 'Name', { max: 100, required: true }),
      email,
      text(b, 'phone', 'Phone', { max: 40 }),
      text(b, 'company', 'Company', { max: 120 }),
      text(b, 'country', 'Country', { max: 80 }),
      quantity,
      product ? product.name : text(b, 'product', 'Product', { max: 150 }),
      text(b, 'message', 'Message', { max: 5000, required: true }),
    )
    res.status(201).json({ ok: true, message: 'Your enquiry has been sent.' })
  }
  r.post('/enquiries', formLimiter, submitEnquiry)
  r.post('/inquiries', formLimiter, submitEnquiry)

  // Product review form (also available as /reviews). Held until approved in the dashboard.
  const submitReview = (req, res) => {
    if (isBot(req)) return res.status(201).json({ ok: true })
    const b = req.body
    const rating = Number(b.rating)
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, 'Choose a rating from 1 to 5.')
    const email = text(b, 'email', 'Email', { max: 254 })
    if (email && !emailOk(email)) throw new HttpError(400, 'Enter a valid email address.')
    const product = productFromBody(b)
    db.prepare('INSERT INTO reviews (product_id, name, email, company, country, rating, comment) VALUES (?,?,?,?,?,?,?)').run(
      product ? product.id : null,
      text(b, 'name', 'Name', { max: 100, required: true }),
      email,
      text(b, 'company', 'Company', { max: 120 }),
      text(b, 'country', 'Country', { max: 80 }),
      rating,
      text(b, 'comment', 'Review', { max: 2000, required: true }),
    )
    res.status(201).json({ ok: true, message: 'Thank you. Your review will appear after approval.' })
  }
  r.post('/reviews', formLimiter, submitReview)
  r.post('/feedback', formLimiter, submitReview)

  return r
}
