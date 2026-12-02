import { Router } from 'express'
import { requireRole } from '../auth.js'
import { HttpError, text, slugify, uniqueSlug, intId } from '../util.js'

const COUNT = '(SELECT COUNT(*)::int FROM products p WHERE p.category_id = c.id)'

export default function categoryRoutes({ db }) {
  const r = Router()
  const canEdit = requireRole('admin', 'editor')
  const find = async id => {
    const c = await db.get('SELECT * FROM categories WHERE id = $1', [id])
    if (!c) throw new HttpError(404, 'That category no longer exists.')
    return c
  }
  const dto = c => ({ id: c.id, name: c.name, slug: c.slug, description: c.description, productCount: c.product_count ?? 0 })
  const withCount = async id => dto(await db.get(`SELECT c.*, ${COUNT} AS product_count FROM categories c WHERE c.id = $1`, [id]))
  const clash = async (name, exceptId = 0) => {
    if (await db.get('SELECT 1 FROM categories WHERE lower(name) = lower($1) AND id <> $2', [name, exceptId])) {
      throw new HttpError(409, 'A category with that name already exists.')
    }
  }

  r.get('/', async (_req, res) => {
    const rows = await db.all(`SELECT c.*, ${COUNT} AS product_count FROM categories c ORDER BY c.name`)
    res.json({ categories: rows.map(dto) })
  })

  r.post('/', canEdit, async (req, res) => {
    const name = text(req.body, 'name', 'Name', { max: 80, required: true })
    const description = text(req.body, 'description', 'Description', { max: 500 })
    await clash(name)
    const slug = await uniqueSlug(db, 'categories', slugify(name))
    const row = await db.get('INSERT INTO categories (name, slug, description) VALUES ($1,$2,$3) RETURNING id', [name, slug, description])
    res.status(201).json({ category: await withCount(row.id) })
  })

  r.patch('/:id', canEdit, async (req, res) => {
    const c = await find(intId(req.params.id))
    const name = text(req.body, 'name', 'Name', { max: 80, required: true })
    const description = text(req.body, 'description', 'Description', { max: 500 })
    await clash(name, c.id)
    await db.run('UPDATE categories SET name = $1, description = $2 WHERE id = $3', [name, description, c.id])
    res.json({ category: await withCount(c.id) })
  })

  r.delete('/:id', canEdit, async (req, res) => {
    const c = await find(intId(req.params.id))
    const n = (await db.get('SELECT COUNT(*)::int AS n FROM products WHERE category_id = $1', [c.id])).n
    if (n > 0) throw new HttpError(409, `This category has ${n} product${n === 1 ? '' : 's'}. Move or delete them first.`)
    await db.run('DELETE FROM categories WHERE id = $1', [c.id])
    res.json({ ok: true })
  })

  return r
}
