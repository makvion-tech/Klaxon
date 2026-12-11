import { Router } from 'express'
import { requireRole } from '../auth.js'
import { imageUpload } from '../upload.js'
import { HttpError, text, toBool, slugify, uniqueSlug, pageParams, likeTerm, intId } from '../util.js'

export const productDto = p => ({
  id: p.id, slug: p.slug, name: p.name,
  category: { id: p.category_id, name: p.category_name, slug: p.category_slug },
  description: p.description, origin: p.origin, grade: p.grade, purity: p.purity, moisture: p.moisture,
  minOrder: p.min_order, packaging: p.packaging, unit: p.unit,
  image: p.image_url, featured: !!p.featured, published: !!p.published, available: !!p.available,
  createdAt: p.created_at, updatedAt: p.updated_at,
})

export const PRODUCT_SELECT = `SELECT p.*, c.name AS category_name, c.slug AS category_slug
  FROM products p JOIN categories c ON c.id = p.category_id`

export default function productRoutes({ db, images }) {
  const r = Router()
  const canEdit = requireRole('admin', 'editor')
  const get = async id => {
    const p = await db.get(`${PRODUCT_SELECT} WHERE p.id = $1`, [id])
    if (!p) throw new HttpError(404, 'That product no longer exists.')
    return p
  }

  async function fields(body) {
    const categoryId = Number(body.categoryId)
    if (!Number.isInteger(categoryId) || categoryId < 1 || categoryId > 2147483647 || !(await db.get('SELECT 1 FROM categories WHERE id = $1', [categoryId]))) {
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
      featured: toBool(body.featured),
      published: body.published === undefined ? true : toBool(body.published),
      available: body.available === undefined ? true : toBool(body.available),
    }
  }

  r.get('/', async (req, res) => {
    const { page, limit, offset } = pageParams(req.query)
    const where = []
    const args = []
    const arg = v => { args.push(v); return `$${args.length}` }
    if (req.query.search) {
      const t = arg(likeTerm(req.query.search))
      where.push(`(p.name ILIKE ${t} ESCAPE '\\' OR p.origin ILIKE ${t} ESCAPE '\\')`)
    }
    if (req.query.category) {
      const c = Number(req.query.category)
      if (Number.isInteger(c) && c > 0 && c <= 2147483647) where.push(`p.category_id = ${arg(c)}`)
    }
    if (req.query.featured === '1') where.push('p.featured')
    if (req.query.status === 'draft') where.push('NOT p.published')
    const clause = where.length ? `WHERE ${where.join(' AND ')}` : ''
    const total = (await db.get(`SELECT COUNT(*)::int AS n FROM products p ${clause}`, args)).n
    const rows = await db.all(`${PRODUCT_SELECT} ${clause} ORDER BY p.updated_at DESC, p.id DESC LIMIT ${arg(limit)} OFFSET ${arg(offset)}`, args)
    res.json({ products: rows.map(productDto), total, page, pages: Math.max(1, Math.ceil(total / limit)) })
  })

  r.get('/:id', async (req, res) => res.json({ product: productDto(await get(intId(req.params.id))) }))

  r.post('/', canEdit, imageUpload, async (req, res) => {
    let stage = 'validating the form'
    let img = { url: '', id: '' }
    try {
      const f = await fields(req.body)
      stage = 'uploading the image'
      if (req.file) img = await images.save(req.file)
      stage = 'saving to the database'
      const slug = await uniqueSlug(db, 'products', slugify(f.name))
      const row = await db.get(`INSERT INTO products
        (slug, name, category_id, description, origin, grade, purity, moisture, min_order, packaging, unit, image_url, image_id, featured, published, available)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING id`,
      [slug, f.name, f.category_id, f.description, f.origin, f.grade, f.purity, f.moisture, f.min_order, f.packaging, f.unit, img.url, img.id, f.featured, f.published, f.available])
      res.status(201).json({ product: productDto(await get(row.id)) })
    } catch (e) {
      console.error(`[PRODUCT CREATE] failed while ${stage}:`, e)
      if (img.id) {
        try { await images.remove(img.id) } catch { /* ignore cleanup errors */ }
      }
      throw e
    }
  })

  r.patch('/:id', canEdit, imageUpload, async (req, res) => {
    const current = await get(intId(req.params.id))
    const f = await fields(req.body)
    let { image_url, image_id } = current
    let newImg = null
    if (req.file) {
      newImg = await images.save(req.file)
      image_url = newImg.url; image_id = newImg.id
    } else if (toBool(req.body.removeImage)) {
      image_url = ''; image_id = ''
    }
    try {
      await db.run(`UPDATE products SET name=$1, category_id=$2, description=$3, origin=$4, grade=$5, purity=$6, moisture=$7,
        min_order=$8, packaging=$9, unit=$10, image_url=$11, image_id=$12, featured=$13, published=$14, available=$15, updated_at=now()
        WHERE id=$16`,
      [f.name, f.category_id, f.description, f.origin, f.grade, f.purity, f.moisture, f.min_order, f.packaging, f.unit, image_url, image_id, f.featured, f.published, f.available, current.id])
    } catch (e) {
      if (newImg) await images.remove(newImg.id)
      throw e
    }
    if (current.image_id && current.image_id !== image_id) await images.remove(current.image_id)
    res.json({ product: productDto(await get(current.id)) })
  })

  r.delete('/:id', canEdit, async (req, res) => {
    const p = await get(intId(req.params.id))
    await db.run('DELETE FROM products WHERE id = $1', [p.id])
    await images.remove(p.image_id)
    res.json({ ok: true })
  })

  return r
}