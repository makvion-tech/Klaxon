import { Router } from 'express'
import { requireRole } from '../auth.js'
import { imageUpload } from '../upload.js'
import { HttpError, text, toBool, slugify, uniqueSlug, pageParams, likeTerm } from '../util.js'

export const productDto = p => ({
  id: p.id, slug: p.slug, name: p.name,
  category: { id: p.category_id, name: p.category_name, slug: p.category_slug },
  description: p.description, origin: p.origin, grade: p.grade, purity: p.purity, moisture: p.moisture,
  minOrder: p.min_order, packaging: p.packaging, unit: p.unit,
  image: p.image_url, featured: !!p.featured, published: !!p.published,
  createdAt: p.created_at, updatedAt: p.updated_at,
})

export const PRODUCT_SELECT = `SELECT p.*, c.name category_name, c.slug category_slug
  FROM products p JOIN categories c ON c.id = p.category_id`

export default function productRoutes({ db, images }) {
  const r = Router()
  const canEdit = requireRole('admin', 'editor')
  const get = id => {
    const p = db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(Number(id))
    if (!p) throw new HttpError(404, 'That product no longer exists.')
    return p
  }

  function fields(body) {
    const categoryId = Number(body.categoryId)
    if (!Number.isInteger(categoryId) || !db.prepare('SELECT 1 FROM categories WHERE id = ?').get(categoryId)) {
      throw new HttpError(400, 'Choose a category.')
    }
    return {
      name: text(body, 'name', 'Name', { max: 150, required: true }),
      category_id: categoryId,
      description: text(body, 'description', 'Description', { max: 5000 }),
      origin: text(body, 'origin', 'Origin', { max: 100 }),
      grade: text(body, 'grade', 'Grade', { max: 100 }),
      purity: text(body, 'purity', 'Purity', { max: 50 }),
      moisture: text(body, 'moisture', 'Moisture', { max: 50 }),
      min_order: text(body, 'minOrder', 'Minimum order', { max: 100 }),
      packaging: text(body, 'packaging', 'Packaging', { max: 200 }),
      unit: text(body, 'unit', 'Unit', { max: 50 }),
      featured: toBool(body.featured) ? 1 : 0,
      published: body.published === undefined ? 1 : toBool(body.published) ? 1 : 0,
    }
  }

  r.get('/', (req, res) => {
    const { page, limit, offset } = pageParams(req.query)
    const where = []
    const args = []
    if (req.query.search) { where.push("(p.name LIKE ? ESCAPE '\\' OR p.origin LIKE ? ESCAPE '\\')"); args.push(likeTerm(req.query.search), likeTerm(req.query.search)) }
    if (req.query.category) { where.push('p.category_id = ?'); args.push(Number(req.query.category)) }
    if (req.query.featured === '1') where.push('p.featured = 1')
    if (req.query.status === 'draft') where.push('p.published = 0')
    const clause = where.length ? `WHERE ${where.join(' AND ')}` : ''
    const total = db.prepare(`SELECT COUNT(*) n FROM products p ${clause}`).get(...args).n
    const rows = db.prepare(`${PRODUCT_SELECT} ${clause} ORDER BY p.updated_at DESC, p.id DESC LIMIT ? OFFSET ?`).all(...args, limit, offset)
    res.json({ products: rows.map(productDto), total, page, pages: Math.max(1, Math.ceil(total / limit)) })
  })

  r.get('/:id', (req, res) => res.json({ product: productDto(get(req.params.id)) }))

  r.post('/', canEdit, imageUpload, async (req, res) => {
    const f = fields(req.body)
    let img = { url: '', id: '' }
    if (req.file) img = await images.save(req.file)
    try {
      const slug = uniqueSlug(db, 'products', slugify(f.name))
      const info = db.prepare(`INSERT INTO products
        (slug, name, category_id, description, origin, grade, purity, moisture, min_order, packaging, unit, image_url, image_id, featured, published)
        VALUES (@slug,@name,@category_id,@description,@origin,@grade,@purity,@moisture,@min_order,@packaging,@unit,@image_url,@image_id,@featured,@published)`)
        .run({ ...f, slug, image_url: img.url, image_id: img.id })
      res.status(201).json({ product: productDto(get(info.lastInsertRowid)) })
    } catch (e) {
      await images.remove(img.id)
      throw e
    }
  })

  r.patch('/:id', canEdit, imageUpload, async (req, res) => {
    const current = get(req.params.id)
    const f = fields(req.body)
    let { image_url, image_id } = current
    let newImg = null
    if (req.file) {
      newImg = await images.save(req.file)
      image_url = newImg.url; image_id = newImg.id
    } else if (toBool(req.body.removeImage)) {
      image_url = ''; image_id = ''
    }
    try {
      db.prepare(`UPDATE products SET name=@name, category_id=@category_id, description=@description, origin=@origin,
        grade=@grade, purity=@purity, moisture=@moisture, min_order=@min_order, packaging=@packaging, unit=@unit,
        image_url=@image_url, image_id=@image_id, featured=@featured, published=@published, updated_at=datetime('now')
        WHERE id=@id`).run({ ...f, image_url, image_id, id: current.id })
    } catch (e) {
      if (newImg) await images.remove(newImg.id)
      throw e
    }
    if (current.image_id && current.image_id !== image_id) await images.remove(current.image_id)
    res.json({ product: productDto(get(current.id)) })
  })

  r.delete('/:id', canEdit, async (req, res) => {
    const p = get(req.params.id)
    db.prepare('DELETE FROM products WHERE id = ?').run(p.id)
    await images.remove(p.image_id)
    res.json({ ok: true })
  })

  return r
}
