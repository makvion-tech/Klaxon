import { Router } from 'express'
import { HttpError, text, emailOk, intId, pageParams, likeTerm } from '../util.js'
import { PRODUCT_SELECT, productDto } from './products.js'
import { sendTeamEmail, sendVisitorEmail } from '../mailer.js'

// Endpoints the public website uses. No sign-in; only published content is exposed.
// Responses use the shape the website pages already expect: { data, pagination }.
export default function publicRoutes({ db, formLimiter }) {
  const r = Router()

  async function publicProduct(p, detail = false) {
    const stats = await db.get(
      "SELECT COUNT(*)::int AS n, AVG(rating)::float AS a FROM reviews WHERE product_id = $1 AND status = 'approved'", [p.id])
    const out = {
      ...productDto(p),
      imageUrl: p.image_url,
      isFeatured: !!p.featured,
      isAvailable: !!p.available,
      avgRating: stats.a ? Math.round(stats.a * 100) / 100 : 0,
      _count: { feedbacks: stats.n },
    }
    if (detail) {
      out.feedbacks = await db.all(
        `SELECT id, name, rating, comment, created_at AS "createdAt" FROM reviews
         WHERE product_id = $1 AND status = 'approved' ORDER BY created_at DESC, id DESC`, [p.id])
    }
    return out
  }

  const truthy = v => v === '1' || v === 'true'

  r.get('/products', async (req, res) => {
    const { page, limit, offset } = pageParams(req.query, 12)
    const args = []
    const ph = v => { args.push(v); return `$${args.length}` }
    const where = ['p.published']
    if (req.query.category) where.push(`c.slug = ${ph(String(req.query.category))}`)
    if (truthy(req.query.featured)) where.push('p.featured')
    if (req.query.search) {
      const t = ph(likeTerm(req.query.search))
      where.push(`(p.name ILIKE ${t} OR p.origin ILIKE ${t} OR p.description ILIKE ${t})`)
    }
    const clause = `WHERE ${where.join(' AND ')}`
    const total = (await db.get(`SELECT COUNT(*)::int AS n FROM products p JOIN categories c ON c.id = p.category_id ${clause}`, args)).n
    const rows = await db.all(`${PRODUCT_SELECT} ${clause} ORDER BY p.featured DESC, p.name LIMIT ${ph(limit)} OFFSET ${ph(offset)}`, args)
    const data = []
    for (const p of rows) data.push(await publicProduct(p))
    res.json({ data, pagination: { total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) } })
  })

  r.get('/products/featured', async (req, res) => {
    const limit = Math.min(24, Math.max(1, parseInt(req.query.limit, 10) || 6))
    const rows = await db.all(`${PRODUCT_SELECT} WHERE p.published AND p.featured ORDER BY p.updated_at DESC LIMIT $1`, [limit])
    const data = []
    for (const p of rows) data.push(await publicProduct(p))
    res.json({ data })
  })

  r.get('/products/:slug', async (req, res) => {
    const p = await db.get(`${PRODUCT_SELECT} WHERE p.slug = $1 AND p.published`, [req.params.slug])
    if (!p) throw new HttpError(404, 'Product not found.')
    res.json({ data: await publicProduct(p, true) })
  })

  r.get('/categories', async (_req, res) => {
    const rows = await db.all(`SELECT c.id, c.name, c.slug, c.description,
      (SELECT COUNT(*)::int FROM products p WHERE p.category_id = c.id AND p.published) AS "productCount"
      FROM categories c ORDER BY c.name`)
    res.json({ data: rows })
  })

  // Approved reviews / testimonials (also available as /feedback)
  const approved = async (_req, res) => {
    const rows = await db.all(`SELECT r.id, r.name, r.company, r.country, r.rating, r.comment, r.created_at AS "createdAt", p.name AS "productName"
      FROM reviews r LEFT JOIN products p ON p.id = r.product_id
      WHERE r.status = 'approved' ORDER BY r.created_at DESC, r.id DESC LIMIT 50`)
    res.json({ data: rows })
  }
  r.get('/reviews', approved)
  r.get('/feedback', approved)

  // "website" is a hidden field real visitors never fill in; bots often do.
  const isBot = req => typeof req.body?.website === 'string' && req.body.website.trim() !== ''

  const productFromBody = async body => {
    if (body.productId === undefined || body.productId === null || body.productId === '') return null
    const p = await db.get('SELECT id, name FROM products WHERE id = $1 AND published', [intId(body.productId, 'product')])
    if (!p) throw new HttpError(404, 'That product is not available.')
    return p
  }

  // Contact form and "Request a quote" form (also available as /inquiries)
  const submitEnquiry = async (req, res) => {
    if (isBot(req)) return res.status(201).json({ ok: true })
    const b = req.body
    const email = text(b, 'email', 'Email', { max: 254, required: true })
    if (!emailOk(email)) throw new HttpError(400, 'Enter a valid email address.')
    const product = await productFromBody(b)
    const quantity = text(b, 'quantity', 'Quantity', { max: 100 })
    const kind = b.kind === 'quote' || product || quantity ? 'quote' : 'enquiry'
    const isCoa = b.requestType === 'coa'

    const f = {
      name: text(b, 'name', 'Name', { max: 100, required: true }),
      email,
      phone: text(b, 'phone', 'Phone', { max: 40 }),
      company: text(b, 'company', 'Company', { max: 120 }),
      country: text(b, 'country', 'Country', { max: 80 }),
      quantity,
      product: product ? product.name : text(b, 'product', 'Product', { max: 150 }),
      message: text(b, 'message', 'Message', { max: 5000 }) || '-',
      // These are not stored in the table, but are included in the team email
      port: text(b, 'port', 'Destination port', { max: 100 }),
      incoterm: text(b, 'incoterm', 'Incoterm', { max: 50 }),
      specifications: text(b, 'specifications', 'Specifications', { max: 2000 }),
      marketingConsent: b.marketingConsent === true || b.marketingConsent === 'true',
      isCoa,
      requestLabel: isCoa ? 'Certificate of Analysis request' : kind === 'quote' ? 'Quote request' : 'Enquiry',
    }

    await db.run(
      'INSERT INTO enquiries (kind, name, email, phone, company, country, quantity, product, message) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [kind, f.name, f.email, f.phone, f.company, f.country, f.quantity, f.product, f.message])

    // The enquiry is saved, so reply to the visitor now and send the emails after.
    res.status(201).json({ ok: true, message: 'Your enquiry has been sent.' })

    const [team, visitor] = await Promise.allSettled([sendTeamEmail(f), sendVisitorEmail(f)])
    if (team.status === 'fulfilled') console.log('[MAIL] team email sent', team.value?.id)
    else console.error('[MAIL] team email FAILED:', team.reason?.message)
    if (visitor.status === 'fulfilled') console.log('[MAIL] visitor email sent', visitor.value?.id)
    else console.error('[MAIL] visitor email FAILED:', visitor.reason?.message)
  }
  r.post('/enquiries', formLimiter, submitEnquiry)
  r.post('/inquiries', formLimiter, submitEnquiry)

  // Product review form (also available as /reviews). Held until approved in the dashboard.
  const submitReview = async (req, res) => {
    if (isBot(req)) return res.status(201).json({ ok: true })
    const b = req.body
    const rating = Number(b.rating)
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, 'Choose a rating from 1 to 5.')
    const email = text(b, 'email', 'Email', { max: 254 })
    if (email && !emailOk(email)) throw new HttpError(400, 'Enter a valid email address.')
    const product = await productFromBody(b)
    await db.run(
      'INSERT INTO reviews (product_id, name, email, company, country, rating, comment) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [
        product ? product.id : null,
        text(b, 'name', 'Name', { max: 100, required: true }),
        email,
        text(b, 'company', 'Company', { max: 120 }),
        text(b, 'country', 'Country', { max: 80 }),
        rating,
        text(b, 'comment', 'Review', { max: 2000, required: true }),
      ])
    res.status(201).json({ ok: true, message: 'Thank you. Your review will appear after approval.' })
  }
  r.post('/reviews', formLimiter, submitReview)
  r.post('/feedback', formLimiter, submitReview)

  return r
}