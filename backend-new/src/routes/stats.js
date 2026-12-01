import { Router } from 'express'

export default function statsRoutes({ db }) {
  const r = Router()
  r.get('/', (req, res) => {
    const n = sql => db.prepare(sql).get().n
    const canInbox = ['admin', 'support'].includes(req.user.role)
    res.json({
      products: n('SELECT COUNT(*) n FROM products'),
      published: n('SELECT COUNT(*) n FROM products WHERE published = 1'),
      featured: n('SELECT COUNT(*) n FROM products WHERE featured = 1'),
      categories: n('SELECT COUNT(*) n FROM categories'),
      newEnquiries: canInbox ? n("SELECT COUNT(*) n FROM enquiries WHERE status = 'new'") : null,
      pendingReviews: canInbox ? n("SELECT COUNT(*) n FROM reviews WHERE status = 'pending'") : null,
      team: req.user.role === 'admin' ? n('SELECT COUNT(*) n FROM users WHERE active = 1') : null,
      recentEnquiries: canInbox
        ? db.prepare('SELECT id, name, kind, product, status, created_at createdAt FROM enquiries ORDER BY created_at DESC, id DESC LIMIT 5').all()
        : [],
    })
  })
  return r
}
