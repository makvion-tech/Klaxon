import { Router } from 'express'
import { requireRole } from '../auth.js'
import { HttpError, text, slugify, uniqueSlug } from '../util.js'

export default function categoryRoutes({ db }) {
  const r = Router()
  const canEdit = requireRole('admin', 'editor')
  const find = id => {
    const c = db.prepare('SELECT * FROM categories WHERE id = ?').get(Number(id))
    if (!c) throw new HttpError(404, 'That category no longer exists.')
    return c
  }
  const dto = c => ({ id: c.id, name: c.name, slug: c.slug, description: c.description, productCount: c.product_count ?? 0 })
  const withCount = id => dto(db.prepare('SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) product_count FROM categories c WHERE c.id = ?').get(id))
  const clash = (name, exceptId = 0) => {
    if (db.prepare('SELECT 1 FROM categories WHERE name = ? AND id != ?').get(name, exceptId)) throw new HttpError(409, 'A category with that name already exists.')
  }

  r.get('/', (_req, res) => {
    const rows = db.prepare('SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) product_count FROM categories c ORDER BY c.name').all()
    res.json({ categories: rows.map(dto) })
  })

  r.post('/', canEdit, (req, res) => {
    const name = text(req.body, 'name', 'Name', { max: 80, required: true })
    const description = text(req.body, 'description', 'Description', { max: 500 })
    clash(name)
    const slug = uniqueSlug(db, 'categories', slugify(name))
    const info = db.prepare('INSERT INTO categories (name, slug, description) VALUES (?,?,?)').run(name, slug, description)
    res.status(201).json({ category: withCount(info.lastInsertRowid) })
  })

  r.patch('/:id', canEdit, (req, res) => {
    const c = find(req.params.id)
    const name = text(req.body, 'name', 'Name', { max: 80, required: true })
    const description = text(req.body, 'description', 'Description', { max: 500 })
    clash(name, c.id)
    db.prepare('UPDATE categories SET name = ?, description = ? WHERE id = ?').run(name, description, c.id)
    res.json({ category: withCount(c.id) })
  })

  r.delete('/:id', canEdit, (req, res) => {
    const c = find(req.params.id)
    const n = db.prepare('SELECT COUNT(*) n FROM products WHERE category_id = ?').get(c.id).n
    if (n > 0) throw new HttpError(409, `This category has ${n} product${n === 1 ? '' : 's'}. Move or delete them first.`)
    db.prepare('DELETE FROM categories WHERE id = ?').run(c.id)
    res.json({ ok: true })
  })

  return r
}
