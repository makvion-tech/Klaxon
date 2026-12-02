import { Router } from 'express'

export default function statsRoutes({ db }) {
  const r = Router()
  r.get('/', async (req, res) => {
    const n = async sql => (await db.get(sql)).n
    const canInbox = ['admin', 'support'].includes(req.user.role)
    res.json({
      products: await n('SELECT COUNT(*)::int AS n FROM products'),
      published: await n('SELECT COUNT(*)::int AS n FROM products WHERE published'),
      featured: await n('SELECT COUNT(*)::int AS n FROM products WHERE featured'),
      categories: await n('SELECT COUNT(*)::int AS n FROM categories'),
      newEnquiries: canInbox ? await n("SELECT COUNT(*)::int AS n FROM enquiries WHERE status = 'new'") : null,
      pendingReviews: canInbox ? await n("SELECT COUNT(*)::int AS n FROM reviews WHERE status = 'pending'") : null,
      team: req.user.role === 'admin' ? await n('SELECT COUNT(*)::int AS n FROM users WHERE active') : null,
      recentEnquiries: canInbox
        ? await db.all('SELECT id, name, kind, product, status, created_at AS "createdAt" FROM enquiries ORDER BY created_at DESC, id DESC LIMIT 5')
        : [],
    })
  })
  return r
}
